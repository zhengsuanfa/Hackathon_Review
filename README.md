# Hackathon Review Board

本地 AI 黑客松评审团工作台。第一版只需要选择赛道并输入 GitHub 仓库和 Demo 链接，不上传文件；系统会读取仓库 README、基础元信息和 Demo 页面元信息，然后让多位可编辑 Skill 的真实职能评委按赛道锚点轮流评审并打分。

## 启动

```bash
npm start
```

默认地址：

```text
http://localhost:4173
```

## 模型配置

本地配置放在 `.env.local`，当前已按提供的 DW 配置预填：

- `ANTHROPIC_BASE_URL`
- `ANTHROPIC_MODEL`
- `ANTHROPIC_AUTH_TOKEN`
- `API_TIMEOUT_MS`

前端会显示 Base URL、模型名、接口类型和超时时间，并允许临时覆盖 API Key。默认情况下 API Key 只在后端读取，不会渲染到浏览器页面。

## Netlify 部署

项目已适配 Netlify：

- 静态前端发布目录：`public`
- Serverless Functions 目录：`netlify/functions`
- `/api/*` 会重写到 Netlify Function
- 构建命令：`npm run check`

在 Netlify 站点设置中添加以下环境变量，且作用域需要包含 Functions：

- `ANTHROPIC_AUTH_TOKEN`
- `ANTHROPIC_BASE_URL`
- `ANTHROPIC_MODEL`
- `ANTHROPIC_DEFAULT_OPUS_MODEL`
- `ANTHROPIC_DEFAULT_SONNET_MODEL`
- `ANTHROPIC_DEFAULT_HAIKU_MODEL`
- `ANTHROPIC_REASONING_MODEL`
- `API_TIMEOUT_MS`
- `LLM_PROVIDER`

本地 `.env.local` 不会被提交到仓库。线上密钥必须通过 Netlify 的环境变量配置，不要写进 `netlify.toml`。

## 第一版范围

- 支持四个赛道的评审锚点与权重：
  - 互动空间：是否愿意再玩一次并分享
  - 抖音精选-内容重构：内容是否转化为看懂、学到、用上的体验
  - AI体验：刷到瞬间是否被打动、满足并自然互动
  - 视觉搜索：真实场景中从触发到体验展开是否清楚
- 支持 GitHub 仓库链接和 Demo 链接
- 支持真实职能评审团
- 支持每位评委的 Skill Prompt 编辑
- 默认评委已按“交流赛重点看创意，技术实现没那么重要”调整
- 支持 Anthropic-compatible 与 OpenAI-compatible 两类接口
- 支持评委轮流调用模型、前端逐个显示结果
- 暂不做文件上传
- 暂不做正式报告导出
