# AI Content Planning Agent / AI 新媒体内容策划助手

一个用于求职展示的 AI 应用项目。它把新媒体内容生产流程拆成账号定位、用户分析、选题生成、标题生成、脚本生成、封面文案、AI 图片 Prompt 和发布计划，并通过一个可运行的 Web Demo 展示完整工作流。

项目重点不是展示复杂工程能力，而是证明我能把内容生产需求拆解为清晰的 AI 工作流，并用轻量 Web 工具完成产品化落地。

## 功能说明

- 输入账号定位、目标平台、内容主题、目标用户、内容风格和输出语言
- 支持平台：小红书 / 抖音 / B站 / 公众号
- 支持风格：专业 / 口语 / 犀利 / 温柔 / 干货 / 种草
- 输出内容定位分析、10 个选题方向、8 个标题、短视频脚本、小红书文案、封面文案、AI 图片生成 Prompt 和 3 天发布计划
- 支持复制 Markdown 结果
- 支持 mock 模式，没有 API Key 也可以演示
- 预留真实 LLM API 调用接口
- API Key 仅从服务端 `.env` 读取，前端不会出现 API Key
- 后端添加 IP 访问频率限制，降低接口被刷风险
- 页面界面中文为主，英文仅保留在产品名、技术标签和模式状态中

## 技术栈

- 前端：HTML / CSS / JavaScript
- 后端：Node.js / Express
- AI 接口：OpenAI-compatible API / OpenAI Node SDK
- 部署准备：VPS / PM2 / Nginx

## 本地运行

```bash
npm install
cp .env.example .env
npm run dev
```

打开：

```text
http://localhost:3000
```

健康检查：

```text
http://localhost:3000/health
```

## .env 配置说明

复制 `.env.example` 为 `.env` 后按需修改：

```env
PORT=3000
MOCK_MODE=true

# Generic OpenAI-compatible provider config
LLM_PROVIDER=xiaomi_mimo
LLM_BASE_URL=https://token-plan-sgp.xiaomimimo.com/v1
LLM_API_KEY=your_llm_api_key_here
LLM_MODEL=mimo-v2.5-pro

# Optional backward compatibility
OPENAI_API_KEY=
```

字段说明：

- `PORT`：本地或服务器运行端口
- `MOCK_MODE`：设置为 `true` 时强制返回示例内容
- `LLM_PROVIDER`：Provider 标识，例如 `xiaomi_mimo`
- `LLM_BASE_URL`：OpenAI-compatible API 地址
- `LLM_API_KEY`：真实 LLM API Key，只能放在服务端 `.env`
- `LLM_MODEL`：真实 API 调用使用的模型名称
- `OPENAI_API_KEY`：兼容旧配置；当 `LLM_API_KEY` 为空时才会读取

## Mock 模式说明

当满足任一条件时，后端会自动使用 mock 模式：

- `MOCK_MODE=true`
- 没有配置 `LLM_API_KEY` 或兼容字段 `OPENAI_API_KEY`

mock 模式适合求职作品集演示、无 Key 本地预览、部署前检查页面流程。

本地测试 mock 模式：

```env
MOCK_MODE=true
LLM_API_KEY=
```

然后运行：

```bash
npm run dev
```

页面生成结果时会显示 `Mock Demo Mode`。

## 页面语言和 Preset 说明

- 页面 UI 默认中文为主，英文主要保留在 `AI Content Planning Agent`、`AI Workflow`、`OpenAI-compatible API`、`Mock Demo Mode`、`AI API Mode`、`Copy Markdown` 等产品和技术标签里。
- 表单里的 `中文 / English / Bilingual` 只控制 AI 生成结果的语言，不控制页面 UI 语言。
- 示例主题按钮只填充账号定位、内容主题和目标用户。
- 示例主题不会覆盖用户当前选择的平台、内容风格和生成语言。

## 接入真实 API

项目支持 OpenAI-compatible API，不限 OpenAI。小米 MiMo、OpenAI 或其他兼容 Chat Completions 格式的服务，都可以通过 `.env` 配置 `baseURL`、`model` 和 `apiKey`。

真实 API 只在后端调用，前端不会读取或传递 API Key。

本地测试真实 API 模式：

1. 确认依赖已安装：

```bash
npm install
```

2. 将 `.env` 中的 `MOCK_MODE` 改为 `false`
3. 填入服务端环境变量：

```env
MOCK_MODE=false
LLM_PROVIDER=xiaomi_mimo
LLM_BASE_URL=https://token-plan-sgp.xiaomimimo.com/v1
LLM_API_KEY=your_xiaomi_mimo_api_key_here
LLM_MODEL=mimo-v2.5-pro
```

4. 重启服务：

```bash
npm run dev
```

页面生成结果时会显示 `AI API Mode`。

如果后端返回 provider，页面会显示类似：

```text
AI API Mode · xiaomi_mimo
```

注意：

- 不要把 `.env` 上传到 GitHub
- 不要把 API Key 写入前端文件
- 不要在日志里打印完整用户输入或 API Key
- 如果 `MOCK_MODE=true`，即使填写了 API Key，也会继续使用 mock 模式
- 如果 `MOCK_MODE=false` 但 `LLM_API_KEY` 和 `OPENAI_API_KEY` 都为空，也会自动回退到 mock 模式
- 部署到 VPS 后，别人访问网站会消耗服务器 `.env` 中配置的 API Key 额度
- 如果某个 provider 不支持 `response_format`，后端会自动不带 `response_format` 重试一次

## Rate Limit 说明

后端只限制 `POST /api/generate`，不会限制静态页面访问。

默认规则：

- 每个 IP 每 5 分钟最多 5 次生成请求
- 超限后返回：

```json
{
  "error": true,
  "code": "RATE_LIMITED",
  "message": "请求过于频繁，请 5 分钟后再试。"
}
```

项目不会记录用户完整输入，不会记录 API Key，也不做第三方用户追踪或分析。

## API 失败排查

如果页面提示真实 API 调用失败，可以按顺序检查：

1. `.env` 是否存在，并且 `MOCK_MODE=false`
2. `.env` 是否填写了 `LLM_API_KEY`，或兼容字段 `OPENAI_API_KEY`
3. `LLM_BASE_URL` 是否正确，例如小米 MiMo 示例为 `https://token-plan-sgp.xiaomimimo.com/v1`
4. `LLM_MODEL` 是否是当前 provider 可用的模型，例如 `mimo-v2.5-pro`
5. 终端是否已重启服务，让新的 `.env` 生效
6. 当前网络是否能访问配置的 provider API
7. API Key 是否有效、是否有额度或权限
8. 如果提示 JSON 解析失败，通常是模型没有按 JSON 返回，可以再次点击生成，或降低输入复杂度后重试

## 生产运行

```bash
npm install --production
cp .env.example .env
npm start
```

## VPS 部署命令

示例流程：

```bash
cd /var/www
git clone your-repo-url ai-content-agent
cd ai-content-agent
npm install --production
cp .env.example .env
nano .env
npm start
```

如果使用压缩包上传，也可以将项目放到 `/var/www/ai-content-agent` 后执行同样命令。

## PM2 启动命令

```bash
npm install -g pm2
pm2 start server.js --name ai-content-agent
pm2 save
pm2 startup
```

常用维护命令：

```bash
pm2 status
pm2 logs ai-content-agent
pm2 restart ai-content-agent
```

## Nginx 反向代理示例

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

项目在 `server.js` 中设置了：

```js
app.set("trust proxy", 1);
```

如果部署在 Nginx 后面，请保留 `X-Real-IP` 和 `X-Forwarded-For`，这样后端 rate limit 才能按真实访客 IP 计算，而不是都识别成反向代理服务器。

修改后检查并重载：

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## 项目结构

```text
ai-content-planning-agent/
  package.json
  server.js
  .env.example
  .gitignore
  README.md
  public/
    index.html
    styles.css
    app.js
  src/
    llm.js
    prompt.js
    mock.js
    utils.js
```

## 后续可改进方向

- 增加多轮改写：标题优化、脚本口播化、文案压缩
- 增加平台模板：小红书种草、抖音口播、B站知识视频、公众号长文
- 增加导出能力：Markdown、TXT、Notion 格式
- 增加更细的安全策略：更严格的输入长度限制、IP 黑名单、请求日志脱敏
- 增加部署版本：HTTPS、域名、访问统计
- 增加提示词版本管理，展示 Prompt 迭代过程

## 求职展示文案

这是一个轻量级 AI 应用作品集项目。我将新媒体内容生产流程拆解为账号定位、目标用户分析、选题生成、标题生成、脚本生成、视觉 Prompt 生成和发布计划，并用 HTML、CSS、JavaScript、Node.js 和 Express 实现了一个可本地运行、可部署到 VPS 的 Web Demo。

项目支持 mock 模式，即使没有 API Key 也可以完成演示；同时预留真实 LLM API 调用接口，并通过 `.env` 管理密钥，避免前端暴露敏感信息。这个项目主要展示我对内容生产流程、AI 工作流设计、Prompt 工程和 Web 工具产品化的理解。
