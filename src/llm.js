const OpenAI = require("openai");
const { buildContentPlanningPrompt, buildJsonRepairPrompt } = require("./prompt");
const { createMockPlan, createMarkdown } = require("./mock");
const { safeJsonParse, createJsonParseError } = require("./utils");

const REQUIRED_FIELDS = [
  "positioningAnalysis",
  "topics",
  "titles",
  "videoScript",
  "xiaohongshuPost",
  "coverCopies",
  "imagePrompts",
  "publishingPlan",
  "markdown"
];

function getProviderConfig() {
  return {
    provider: process.env.LLM_PROVIDER || "openai-compatible",
    baseURL: process.env.LLM_BASE_URL || undefined,
    apiKey: process.env.LLM_API_KEY || process.env.OPENAI_API_KEY || "",
    model: process.env.LLM_MODEL || "mimo-v2.5-pro"
  };
}

function shouldUseMock() {
  const { apiKey } = getProviderConfig();
  return process.env.MOCK_MODE === "true" || !apiKey;
}

function debugRawContent(label, text) {
  if (process.env.DEBUG_LLM_RAW !== "true") return;
  const preview = String(text || "").slice(0, 300);
  console.info(`[llm:${label}:preview]`, preview);
}

function normalizePlan(data, input) {
  if (!data.topics && data.topicDirections) {
    data.topics = data.topicDirections;
  }
  if (!data.topicDirections && data.topics) {
    data.topicDirections = data.topics;
  }
  if (!data.videoScript && data.shortVideoScript) {
    data.videoScript = data.shortVideoScript;
  }
  if (!data.shortVideoScript && data.videoScript) {
    data.shortVideoScript = data.videoScript;
  }
  if (!data.markdown) {
    data.markdown = createMarkdown(data, input.outputLanguage);
  }
  return data;
}

function validateArrayField(data, field, expectedLength) {
  if (!Array.isArray(data[field]) || data[field].length !== expectedLength) {
    const error = new Error(`LLM response field "${field}" must be an array with ${expectedLength} items.`);
    error.code = "JSON_PARSE_FAILED";
    error.statusCode = 502;
    error.publicMessage = "AI 返回内容结构不完整，请重新生成或稍后再试。";
    throw error;
  }
}

function validatePlanShape(data) {
  const missing = REQUIRED_FIELDS.filter((field) => data[field] === undefined);
  if (missing.length > 0) {
    const error = new Error(`LLM response missing fields: ${missing.join(", ")}`);
    error.code = "JSON_PARSE_FAILED";
    error.statusCode = 502;
    error.publicMessage = "AI 返回内容结构不完整，请重新生成或稍后再试。";
    throw error;
  }

  validateArrayField(data, "topics", 10);
  validateArrayField(data, "titles", 8);
  validateArrayField(data, "coverCopies", 3);
  validateArrayField(data, "imagePrompts", 3);
  validateArrayField(data, "publishingPlan", 3);
}

function parseModelJson(text, input) {
  const data = normalizePlan(safeJsonParse(text), input);
  validatePlanShape(data);
  return data;
}

async function createCompletion(client, requestBody, useJsonFormat) {
  const body = useJsonFormat
    ? {
        ...requestBody,
        response_format: { type: "json_object" }
      }
    : requestBody;

  return client.chat.completions.create(body);
}

function isResponseFormatError(error) {
  const message = String(error?.message || "").toLowerCase();
  const status = error?.status || error?.statusCode;
  return (
    status === 400 ||
    message.includes("response_format") ||
    message.includes("json_object") ||
    message.includes("unsupported")
  );
}

async function requestWithJsonFormatFallback(client, requestBody) {
  try {
    return await createCompletion(client, requestBody, true);
  } catch (error) {
    if (!isResponseFormatError(error)) {
      throw error;
    }
    return createCompletion(client, requestBody, false);
  }
}

function getCompletionText(completion) {
  return completion?.choices?.[0]?.message?.content || "";
}

async function repairJsonWithModel(client, baseRequestBody, rawContent) {
  const repairBody = {
    ...baseRequestBody,
    temperature: 0.1,
    max_tokens: 4000,
    messages: [
      {
        role: "system",
        content: "You repair malformed model output into one valid JSON object."
      },
      {
        role: "user",
        content: buildJsonRepairPrompt(rawContent)
      }
    ]
  };

  const completion = await requestWithJsonFormatFallback(client, repairBody);
  return getCompletionText(completion);
}

async function callCompatibleProvider(input) {
  const { apiKey, baseURL, model, provider } = getProviderConfig();
  const client = new OpenAI({
    apiKey,
    baseURL
  });

  const requestBody = {
    model,
    temperature: 0.7,
    max_tokens: 4000,
    messages: [
      {
        role: "system",
        content: "Return one valid JSON object only. Do not use Markdown fences. Do not add explanations."
      },
      {
        role: "user",
        content: buildContentPlanningPrompt(input)
      }
    ]
  };

  try {
    const completion = await requestWithJsonFormatFallback(client, requestBody);
    let rawText = getCompletionText(completion);
    if (!rawText.trim()) {
      const retryCompletion = await createCompletion(client, requestBody, false);
      rawText = getCompletionText(retryCompletion);
    }
    debugRawContent("initial", rawText);

    try {
      return parseModelJson(rawText, input);
    } catch (parseError) {
      if (parseError.code !== "JSON_PARSE_FAILED") {
        throw parseError;
      }

      const repairedText = await repairJsonWithModel(client, requestBody, rawText);
      debugRawContent("repair", repairedText);

      try {
        return parseModelJson(repairedText, input);
      } catch (repairParseError) {
        throw createJsonParseError(`JSON repair failed: ${repairParseError.message}`);
      }
    }
  } catch (error) {
    if (error.code === "JSON_PARSE_FAILED") {
      throw error;
    }
    if (error.publicMessage) {
      throw error;
    }

    const wrapped = new Error(`${provider} API request failed: ${error.message}`);
    wrapped.statusCode = 502;
    wrapped.publicMessage = "真实 API 调用失败，请检查 Provider 地址、API Key、模型名称、网络或额度后重试。";
    throw wrapped;
  }
}

async function generateContentPlan(input, options = {}) {
  const useMock = options.forceMock ?? shouldUseMock();
  const { provider } = getProviderConfig();

  if (useMock) {
    return {
      mode: "mock",
      provider,
      data: createMockPlan(input)
    };
  }

  return {
    mode: "api",
    provider,
    data: await callCompatibleProvider(input)
  };
}

module.exports = {
  generateContentPlan,
  getProviderConfig,
  shouldUseMock
};
