const form = document.querySelector("#plannerForm");
const resultBox = document.querySelector("#resultBox");
const statusBox = document.querySelector("#statusBox");
const copyButton = document.querySelector("#copyButton");
const clearButton = document.querySelector("#clearButton");
const generateButton = document.querySelector("#generateButton");
const themeToggle = document.querySelector("#themeToggle");
const outputWorkspace = document.querySelector("#outputWorkspace");

let currentMarkdown = "";

const LABELS = {
  中文: {
    analysis: "内容定位分析",
    topics: "选题方向",
    titles: "标题建议",
    script: "短视频脚本",
    post: "小红书文案",
    cover: "封面文案",
    prompts: "AI 图片 Prompt",
    plan: "发布计划",
    markdown: "Markdown 导出",
    generating: "正在生成结构化内容方案...",
    fail: "生成失败，请稍后再试。",
    mock: "已生成 Mock Demo Mode 内容。",
    api: "已生成 AI API Mode 内容。",
    copied: "Markdown 已复制。",
    cleared: "已清空生成结果。",
    empty: "填写左侧信息后，生成结构化内容方案。"
  },
  English: {
    analysis: "内容定位分析",
    topics: "选题方向",
    titles: "标题建议",
    script: "短视频脚本",
    post: "小红书文案",
    cover: "封面文案",
    prompts: "AI 图片 Prompt",
    plan: "发布计划",
    markdown: "Markdown 导出",
    generating: "正在生成结构化内容方案...",
    fail: "生成失败，请稍后再试。",
    mock: "已生成 Mock Demo Mode 内容。",
    api: "已生成 AI API Mode 内容。",
    copied: "Markdown 已复制。",
    cleared: "已清空生成结果。",
    empty: "填写左侧信息后，生成结构化内容方案。"
  },
  Bilingual: {
    analysis: "内容定位分析",
    topics: "选题方向",
    titles: "标题建议",
    script: "短视频脚本",
    post: "小红书文案",
    cover: "封面文案",
    prompts: "AI 图片 Prompt",
    plan: "发布计划",
    markdown: "Markdown 导出",
    generating: "正在生成结构化内容方案...",
    fail: "生成失败，请稍后再试。",
    mock: "已生成 Mock Demo Mode 内容。",
    api: "已生成 AI API Mode 内容。",
    copied: "Markdown 已复制。",
    cleared: "已清空生成结果。",
    empty: "填写左侧信息后，生成结构化内容方案。"
  }
};

const PRESETS = {
  job: {
    accountPositioning: "面向想转型 AI 内容运营的新人，分享可执行的 AI 工具、内容策划流程和作品集方法。",
    topic: "用 AI 搭建新媒体内容策划流程",
    targetAudience: "想进入新媒体、AIGC 或互联网内容岗位的求职者"
  },
  brand: {
    accountPositioning: "面向自由职业者和个人品牌创作者，分享如何用 AI 提升内容生产效率和表达一致性。",
    topic: "个人品牌如何用 AI 建立稳定内容系统",
    targetAudience: "想持续输出专业内容但缺少流程的个人创作者"
  },
  product: {
    accountPositioning: "面向互联网产品和运营团队，拆解 AI 工具在内容策划、发布节奏和视觉创意中的落地方式。",
    topic: "AI 内容策划工具的产品发布短视频方案",
    targetAudience: "需要为新工具做内容冷启动的产品运营"
  }
};

function currentLanguage() {
  const formData = new FormData(form);
  return formData.get("outputLanguage") || "中文";
}

function labels(language = currentLanguage()) {
  return LABELS[language] || LABELS["中文"];
}

function setStatus(message, type = "normal") {
  statusBox.textContent = message;
  statusBox.className = type === "error" ? "status error" : type === "loading" ? "status loading" : "status";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderList(items, ordered = false) {
  const tag = ordered ? "ol" : "ul";
  return `<${tag}>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</${tag}>`;
}

function renderModeBadge(mode, provider) {
  const text = mode === "api" && provider ? `AI API Mode · ${provider}` : mode === "api" ? "AI API Mode" : "Mock Demo Mode";
  const className = mode === "api" ? "mode-badge api" : "mode-badge mock";
  return `<span class="${className}">${escapeHtml(text)}</span>`;
}

function card(title, content) {
  return `
    <section class="result-card">
      <h3>${escapeHtml(title)}</h3>
      ${content}
    </section>
  `;
}

function renderResult(data, mode, language, provider) {
  const l = labels(language);
  const topics = data.topics || data.topicDirections || [];
  const videoScript = data.videoScript || data.shortVideoScript || {
    hook: "",
    sceneBreakdown: [],
    cta: ""
  };

  resultBox.innerHTML = `
    <div class="result-mode">${renderModeBadge(mode, provider)}</div>
    ${card(l.analysis, `<p>${escapeHtml(data.positioningAnalysis)}</p>`)}
    ${card(l.topics, renderList(topics, true))}
    ${card(l.titles, renderList(data.titles || [], true))}
    ${card(
      l.script,
      `<p><strong>Hook:</strong> ${escapeHtml(videoScript.hook)}</p>
       ${renderList(videoScript.sceneBreakdown || [], true)}
       <p><strong>CTA:</strong> ${escapeHtml(videoScript.cta)}</p>`
    )}
    ${card(
      l.post,
      `<p><strong>${escapeHtml(data.xiaohongshuPost?.title || "")}</strong></p>
       <p>${escapeHtml(data.xiaohongshuPost?.body || "").replaceAll("\n", "<br>")}</p>
       <p>${escapeHtml((data.xiaohongshuPost?.hashtags || []).join(" "))}</p>`
    )}
    ${card(l.cover, renderList(data.coverCopies || [], true))}
    ${card(l.prompts, renderList(data.imagePrompts || [], true))}
    ${card(l.plan, renderList((data.publishingPlan || []).map((item) => `${item.day}: ${item.content} (${item.platformNote})`)))}
    ${card(l.markdown, `<pre>${escapeHtml(data.markdown || "")}</pre>`)}
  `;
}

function getFormPayload() {
  const formData = new FormData(form);
  return Object.fromEntries(formData.entries());
}

function setField(name, value) {
  const field = form.elements[name];
  if (field) {
    field.value = value;
  }
}

function setSegment(fieldName, value) {
  const input = form.querySelector(`[data-segment-input="${fieldName}"]`);
  if (input) {
    input.value = value;
  }

  form.querySelectorAll(`[data-segment="${fieldName}"]`).forEach((button) => {
    button.classList.toggle("active", button.dataset.value === value);
  });
}

function applyPreset(name) {
  const preset = PRESETS[name];
  if (!preset) return;

  setField("accountPositioning", preset.accountPositioning);
  setField("topic", preset.topic);
  setField("targetAudience", preset.targetAudience);
  setStatus("已填充示例主题，平台、风格和生成语言保持不变。");
}

document.querySelectorAll("[data-segment]").forEach((button) => {
  button.addEventListener("click", () => {
    setSegment(button.dataset.segment, button.dataset.value);
  });
});

document.querySelectorAll("[data-preset]").forEach((button) => {
  button.addEventListener("click", () => {
    applyPreset(button.dataset.preset);
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const language = currentLanguage();
  const l = labels(language);
  generateButton.disabled = true;
  copyButton.disabled = true;
  currentMarkdown = "";
  resultBox.innerHTML = "";
  setStatus(l.generating, "loading");

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(getFormPayload())
    });

    const payload = await response.json();
    if (!response.ok || !payload.success) {
      throw new Error(payload.message || payload.error || l.fail);
    }

    currentMarkdown = payload.data.markdown || "";
    renderResult(payload.data, payload.mode, language, payload.provider);
    copyButton.disabled = !currentMarkdown;
    setStatus(payload.mode === "mock" ? l.mock : l.api);
    outputWorkspace.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    resultBox.innerHTML = "";
    setStatus(error.message, "error");
  } finally {
    generateButton.disabled = false;
  }
});

copyButton.addEventListener("click", async () => {
  if (!currentMarkdown) return;
  await navigator.clipboard.writeText(currentMarkdown);
  setStatus(labels().copied);
});

clearButton.addEventListener("click", () => {
  form.reset();
  setSegment("platform", "小红书");
  setSegment("style", "专业");
  setSegment("outputLanguage", "中文");
  resultBox.innerHTML = "";
  currentMarkdown = "";
  copyButton.disabled = true;
  setStatus(labels().cleared);
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "☼" : "◐";
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  themeToggle.textContent = "☼";
}

setSegment("platform", "小红书");
setSegment("style", "专业");
setSegment("outputLanguage", "中文");
setStatus(labels().empty);
