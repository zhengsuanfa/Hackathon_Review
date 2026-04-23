# Hackathon Review Board

本地 AI 黑客松评审团工作台。第一版只需要输入 GitHub 仓库和 Demo 链接，不上传文件；系统会读取仓库 README、基础元信息和 Demo 页面元信息，然后让多位可编辑 Skill 的真实职能评委轮流评审并打分。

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

## 第一版范围

- 支持 GitHub 仓库链接和 Demo 链接
- 支持真实职能评审团
- 支持每位评委的 Skill Prompt 编辑
- 支持 Anthropic-compatible 与 OpenAI-compatible 两类接口
- 支持评委轮流调用模型、前端逐个显示结果
- 暂不做文件上传
- 暂不做正式报告导出

