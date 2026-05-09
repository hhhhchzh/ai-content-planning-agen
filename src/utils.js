const PLATFORM_OPTIONS = ["小红书", "抖音", "B站", "公众号"];
const STYLE_OPTIONS = ["专业", "口语", "犀利", "温柔", "干货", "种草"];
const LANGUAGE_OPTIONS = ["中文", "English", "Bilingual"];

function cleanText(value) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim();
}

function assertInList(value, list, fieldName) {
  if (!list.includes(value)) {
    const error = new Error(`${fieldName} 不在支持范围内。`);
    error.statusCode = 400;
    error.publicMessage = error.message;
    throw error;
  }
}

function assertMaxLength(value, maxLength, fieldName) {
  if (value.length > maxLength) {
    const error = new Error(`${fieldName} 最多 ${maxLength} 字。`);
    error.statusCode = 400;
    error.publicMessage = error.message;
    throw error;
  }
}

function normalizeInput(body) {
  const accountPositioning = cleanText(body.accountPosition || body.accountPositioning);
  const targetAudience = cleanText(body.audience || body.targetAudience);
  const style = cleanText(body.tone || body.style);
  const outputLanguage = cleanText(body.outputLanguage || body.language);

  return {
    accountPositioning,
    accountPosition: accountPositioning,
    platform: cleanText(body.platform),
    topic: cleanText(body.topic),
    targetAudience,
    audience: targetAudience,
    style,
    tone: style,
    outputLanguage,
    language: outputLanguage
  };
}

function validatePayload(body) {
  const payload = normalizeInput(body);

  if (!payload.accountPositioning || !payload.topic || !payload.targetAudience) {
    const error = new Error("请完整填写账号定位、内容主题和目标用户。");
    error.statusCode = 400;
    error.publicMessage = error.message;
    throw error;
  }

  assertMaxLength(payload.accountPositioning, 200, "账号定位");
  assertMaxLength(payload.topic, 200, "内容主题");
  assertMaxLength(payload.targetAudience, 200, "目标用户");
  assertInList(payload.platform, PLATFORM_OPTIONS, "目标平台");
  assertInList(payload.style, STYLE_OPTIONS, "内容风格");
  assertInList(payload.outputLanguage, LANGUAGE_OPTIONS, "输出语言");

  return payload;
}

function summarizeRequest(payload) {
  return {
    platform: payload.platform,
    style: payload.style,
    outputLanguage: payload.outputLanguage,
    topicLength: payload.topic.length,
    audienceLength: payload.targetAudience.length
  };
}

function createJsonParseError(message) {
  const error = new Error(message);
  error.code = "JSON_PARSE_FAILED";
  error.statusCode = 502;
  error.publicMessage = "AI 返回内容不是有效 JSON，请重新生成或稍后再试。";
  return error;
}

function stripCodeFence(text) {
  let value = String(text || "").trim();
  value = value.replace(/^```(?:json|JSON)?\s*/i, "").replace(/\s*```$/i, "").trim();
  return value;
}

function extractJsonObject(text) {
  const cleaned = stripCodeFence(text);
  if (!cleaned) {
    throw createJsonParseError("LLM response is empty.");
  }

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw createJsonParseError("LLM response does not contain a JSON object.");
  }

  return cleaned.slice(firstBrace, lastBrace + 1).trim();
}

function safeJsonParse(text) {
  const candidates = [];
  const cleaned = stripCodeFence(text);
  if (cleaned) candidates.push(cleaned);

  try {
    const extracted = extractJsonObject(text);
    if (!candidates.includes(extracted)) {
      candidates.push(extracted);
    }
  } catch (error) {
    if (candidates.length === 0) throw error;
  }

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch (error) {
      // Try the next candidate. Some providers wrap JSON in prose or fences.
    }
  }

  throw createJsonParseError("Unable to parse JSON object from LLM response.");
}

module.exports = {
  validatePayload,
  summarizeRequest,
  normalizeInput,
  safeJsonParse,
  extractJsonObject,
  createJsonParseError
};
