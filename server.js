require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const { generateContentPlan, getProviderConfig, shouldUseMock } = require("./src/llm");
const { validatePayload, summarizeRequest } = require("./src/utils");

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: false
  })
);
app.use(cors());
app.use(express.json({ limit: "24kb" }));
app.use(express.static(path.join(__dirname, "public")));

const apiLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: true,
      code: "RATE_LIMITED",
      message: "请求过于频繁，请 5 分钟后再试。"
    });
  }
});

app.get("/health", (req, res) => {
  const { provider, baseURL, model } = getProviderConfig();
  res.json({
    status: "ok",
    mockMode: shouldUseMock(),
    provider,
    baseURLConfigured: Boolean(baseURL),
    model,
    timestamp: new Date().toISOString()
  });
});

app.post("/api/generate", apiLimiter, async (req, res) => {
  try {
    const payload = validatePayload(req.body);

    // Log only compact metadata. Never print API keys or full user input.
    console.info("[generate]", summarizeRequest(payload));

    const useMock = shouldUseMock();
    const { provider } = getProviderConfig();
    const result = await generateContentPlan(payload, { forceMock: useMock });
    res.json({
      success: true,
      mode: useMock ? "mock" : "api",
      provider,
      data: result.data
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    console.error("[generate:error]", error.message);
    if (error.code === "JSON_PARSE_FAILED") {
      res.status(statusCode).json({
        success: false,
        error: true,
        code: "JSON_PARSE_FAILED",
        message: "AI 返回内容不是有效 JSON，请重新生成或稍后再试。"
      });
      return;
    }

    res.status(statusCode).json({
      success: false,
      error: true,
      code: error.code || "GENERATION_FAILED",
      message: error.publicMessage || "生成失败，请稍后再试。"
    });
  }
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Not found"
  });
});

app.listen(PORT, () => {
  console.log(`AI Content Planning Agent is running at http://localhost:${PORT}`);
});
