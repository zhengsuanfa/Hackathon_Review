import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "public");

loadDotEnv(path.join(__dirname, ".env.local"));
loadDotEnv(path.join(__dirname, ".env"));

const PORT = Number(process.env.PORT || 4173);
const DEFAULT_TIMEOUT_MS = Number(process.env.API_TIMEOUT_MS || 120000);
const INSPECT_TIMEOUT_MS = Number(process.env.INSPECT_TIMEOUT_MS || 12000);
const TEXT_LIMIT = 18000;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);

    if (req.method === "GET" && url.pathname === "/api/config") {
      return sendJson(res, {
        provider: process.env.LLM_PROVIDER || "anthropic",
        baseUrl: process.env.ANTHROPIC_BASE_URL || "",
        model: process.env.ANTHROPIC_MODEL || process.env.ANTHROPIC_DEFAULT_OPUS_MODEL || "",
        timeoutMs: DEFAULT_TIMEOUT_MS,
        hasToken: Boolean(process.env.ANTHROPIC_AUTH_TOKEN)
      });
    }

    if (req.method === "POST" && url.pathname === "/api/inspect") {
      const body = await readBody(req);
      const payload = JSON.parse(body || "{}");
      const inspected = await inspectSubmission(payload);
      return sendJson(res, inspected);
    }

    if (req.method === "POST" && url.pathname === "/api/review") {
      const body = await readBody(req);
      const payload = JSON.parse(body || "{}");
      const reviewed = await reviewSubmission(payload);
      return sendJson(res, reviewed);
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      return sendJson(res, { error: "Method not allowed" }, 405);
    }

    return serveStatic(url.pathname, res, req.method === "HEAD");
  } catch (error) {
    console.error(error);
    return sendJson(res, { error: error.message || "Unexpected server error" }, 500);
  }
});

server.listen(PORT, () => {
  console.log(`Hackathon Review Board running at http://localhost:${PORT}`);
});

function loadDotEnv(filePath) {
  if (!existsSync(filePath)) return;
  const source = readFileSync(filePath, "utf8");
  for (const line of source.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

async function serveStatic(pathname, res, isHead = false) {
  const normalized = pathname === "/" ? "/index.html" : decodeURIComponent(pathname);
  const requested = path.normalize(path.join(publicDir, normalized));
  if (!requested.startsWith(publicDir)) {
    return sendJson(res, { error: "Forbidden" }, 403);
  }

  try {
    const content = await readFile(requested);
    const ext = path.extname(requested);
    res.writeHead(200, {
      "content-type": MIME_TYPES[ext] || "application/octet-stream",
      "cache-control": "no-store"
    });
    res.end(isHead ? null : content);
  } catch {
    const fallback = await readFile(path.join(publicDir, "index.html"));
    res.writeHead(200, {
      "content-type": MIME_TYPES[".html"],
      "cache-control": "no-store"
    });
    res.end(isHead ? null : fallback);
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2_000_000) {
        reject(new Error("Request body too large"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function sendJson(res, payload, status = 200) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

async function inspectSubmission(payload) {
  const repoUrl = String(payload.repoUrl || "").trim();
  const demoUrl = String(payload.demoUrl || "").trim();
  const title = String(payload.title || "").trim();

  if (!repoUrl || !demoUrl) {
    throw new Error("请填写 GitHub 仓库和 Demo 链接。");
  }

  const parsedRepo = parseGitHubRepo(repoUrl);
  const [repoMeta, readme, packageJson, demoMeta] = await Promise.all([
    parsedRepo ? settle(fetchGitHubRepo(parsedRepo), null) : Promise.resolve(null),
    parsedRepo ? settle(fetchGitHubReadme(parsedRepo), "") : Promise.resolve(""),
    parsedRepo ? settle(fetchGitHubFile(parsedRepo, "package.json"), "") : Promise.resolve(""),
    settle(fetchDemoMeta(demoUrl), { reachable: false, status: 0, title: "", description: "Demo 读取超时或失败。", contentType: "" })
  ]);

  const inferredTitle = title || repoMeta?.name || parsedRepo?.repo || "未命名作品";
  const contextText = buildSubmissionContext({
    title: inferredTitle,
    repoUrl,
    demoUrl,
    repoMeta,
    readme,
    packageJson,
    demoMeta
  });

  return {
    title: inferredTitle,
    repoUrl,
    demoUrl,
    repo: repoMeta,
    readme: truncate(readme, TEXT_LIMIT),
    packageJson: truncate(packageJson, 6000),
    demoMeta,
    contextText: truncate(contextText, TEXT_LIMIT + 8000)
  };
}

function parseGitHubRepo(repoUrl) {
  try {
    const url = new URL(repoUrl);
    if (!url.hostname.toLowerCase().includes("github.com")) return null;
    const [owner, repoRaw] = url.pathname.replace(/^\/+/, "").split("/");
    if (!owner || !repoRaw) return null;
    return { owner, repo: repoRaw.replace(/\.git$/, "") };
  } catch {
    return null;
  }
}

async function fetchGitHubRepo({ owner, repo }) {
  const data = await fetchJsonWithTimeout(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: { "user-agent": "hackathon-review-board" }
  }, INSPECT_TIMEOUT_MS);
  return {
    owner,
    name: data.name,
    fullName: data.full_name,
    description: data.description || "",
    language: data.language || "",
    stars: data.stargazers_count || 0,
    forks: data.forks_count || 0,
    topics: Array.isArray(data.topics) ? data.topics : [],
    defaultBranch: data.default_branch || "main",
    pushedAt: data.pushed_at || "",
    homepage: data.homepage || ""
  };
}

async function fetchGitHubReadme({ owner, repo }) {
  try {
    const data = await fetchJsonWithTimeout(`https://api.github.com/repos/${owner}/${repo}/readme`, {
      headers: { "user-agent": "hackathon-review-board", accept: "application/vnd.github+json" }
    }, INSPECT_TIMEOUT_MS);
    if (data.content) {
      return Buffer.from(data.content, "base64").toString("utf8");
    }
  } catch {
    return "";
  }
  return "";
}

async function fetchGitHubFile({ owner, repo }, filePath) {
  try {
    const data = await fetchJsonWithTimeout(`https://api.github.com/repos/${owner}/${repo}/contents/${encodeURIComponent(filePath)}`, {
      headers: { "user-agent": "hackathon-review-board", accept: "application/vnd.github+json" }
    }, INSPECT_TIMEOUT_MS);
    if (data.content) {
      return Buffer.from(data.content, "base64").toString("utf8");
    }
  } catch {
    return "";
  }
  return "";
}

async function fetchDemoMeta(demoUrl) {
  try {
    const response = await fetchWithTimeout(demoUrl, {
      headers: {
        "user-agent": "Mozilla/5.0 hackathon-review-board",
        accept: "text/html,application/xhtml+xml"
      }
    }, Math.min(INSPECT_TIMEOUT_MS, 20000));
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok) {
      return { reachable: false, status: response.status, title: "", description: "", contentType };
    }
    if (!contentType.includes("text/html")) {
      return { reachable: true, status: response.status, title: "", description: "", contentType };
    }
    const html = (await response.text()).slice(0, 160000);
    return {
      reachable: true,
      status: response.status,
      title: decodeHtml(extractTag(html, /<title[^>]*>([\s\S]*?)<\/title>/i)),
      description: decodeHtml(extractTag(html, /<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
        extractTag(html, /<meta\s+[^>]*property=["']og:description["'][^>]*content=["']([^"']*)["'][^>]*>/i)),
      contentType
    };
  } catch (error) {
    return { reachable: false, status: 0, title: "", description: error.message || "", contentType: "" };
  }
}

async function settle(promise, fallback) {
  try {
    return await promise;
  } catch (error) {
    console.warn(error.message || error);
    return fallback;
  }
}

function extractTag(source, pattern) {
  const match = source.match(pattern);
  return match ? match[1].trim() : "";
}

function decodeHtml(value) {
  return String(value || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function buildSubmissionContext({ title, repoUrl, demoUrl, repoMeta, readme, packageJson, demoMeta }) {
  return [
    `作品名称: ${title}`,
    `GitHub 仓库: ${repoUrl}`,
    `Demo 链接: ${demoUrl}`,
    "",
    "仓库元信息:",
    repoMeta ? JSON.stringify(repoMeta, null, 2) : "未能读取 GitHub 仓库元信息。",
    "",
    "Demo 元信息:",
    demoMeta ? JSON.stringify(demoMeta, null, 2) : "未能读取 Demo 页面元信息。",
    "",
    "package.json:",
    packageJson ? truncate(packageJson, 6000) : "未读取到 package.json。",
    "",
    "README:",
    readme ? truncate(readme, TEXT_LIMIT) : "未读取到 README。"
  ].join("\n");
}

async function reviewSubmission(payload) {
  const submission = payload.submission || {};
  const judge = payload.judge || {};
  const modelConfig = payload.modelConfig || {};

  if (!submission.contextText) throw new Error("缺少作品上下文，请先读取作品。");
  if (!judge.name || !judge.skillPrompt) throw new Error("缺少评委配置。");

  const provider = modelConfig.provider || process.env.LLM_PROVIDER || "anthropic";
  const baseUrl = trimTrailingSlash(modelConfig.baseUrl || process.env.ANTHROPIC_BASE_URL || "");
  const model = modelConfig.model || process.env.ANTHROPIC_MODEL || process.env.ANTHROPIC_DEFAULT_OPUS_MODEL || "";
  const apiKey = modelConfig.apiKey || process.env.ANTHROPIC_AUTH_TOKEN || "";
  const temperature = Number(modelConfig.temperature ?? 0.35);
  const timeoutMs = Number(modelConfig.timeoutMs || DEFAULT_TIMEOUT_MS);

  if (!baseUrl || !model || !apiKey) {
    throw new Error("模型配置不完整：需要 Base URL、模型名和 API Key。");
  }

  const prompt = buildJudgePrompt(submission, judge);
  const startedAt = Date.now();
  const rawText = provider === "openai"
    ? await callOpenAiCompatible({ baseUrl, model, apiKey, temperature, timeoutMs, prompt })
    : await callAnthropicCompatible({ baseUrl, model, apiKey, temperature, timeoutMs, prompt });

  const parsed = parseReviewJson(rawText);
  return {
    judgeId: judge.id,
    judgeName: judge.name,
    role: judge.role,
    elapsedMs: Date.now() - startedAt,
    rawText,
    review: normalizeReview(parsed, rawText)
  };
}

function buildJudgePrompt(submission, judge) {
  return `你正在担任黑客松作品评审。请基于下面的作品信息进行独立评审，不要假设你已经浏览了无法访问的页面；如果信息不足，请在风险或追问中说明。

评委姓名: ${judge.name}
评委角色: ${judge.role || ""}
评委评审偏好 / Skill:
${judge.skillPrompt}

评分维度，总分 100:
- innovation: 创新性，0-20
- productValue: 产品价值，0-20
- technicalExecution: 技术实现，0-20
- userExperience: 用户体验，0-15
- completeness: 完成度，0-15
- presentation: 表达与 Demo 可理解性，0-10

请只输出合法 JSON，不要输出 Markdown，不要用代码块。JSON 结构必须是:
{
  "summary": "一句话总体判断",
  "strengths": ["亮点1", "亮点2"],
  "risks": ["风险1", "风险2"],
  "questions": ["需要追问的问题1"],
  "suggestions": ["改进建议1", "改进建议2"],
  "scores": {
    "innovation": 0,
    "productValue": 0,
    "technicalExecution": 0,
    "userExperience": 0,
    "completeness": 0,
    "presentation": 0
  },
  "totalScore": 0,
  "verdict": "进入下一轮 / 有潜力但需补强 / 暂不推荐",
  "confidence": "high / medium / low"
}

作品信息:
${submission.contextText}`;
}

async function callAnthropicCompatible({ baseUrl, model, apiKey, temperature, timeoutMs, prompt }) {
  const url = `${baseUrl}/v1/messages`;
  const response = await fetchJsonWithTimeout(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "anthropic-version": "2023-06-01",
      "x-api-key": apiKey,
      authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      max_tokens: 2200,
      temperature,
      system: "你是严谨的黑客松评审助手，输出必须是可解析的 JSON。",
      messages: [{ role: "user", content: prompt }]
    })
  }, timeoutMs);

  if (Array.isArray(response.content)) {
    return response.content
      .map((part) => typeof part === "string" ? part : part.text || "")
      .join("\n")
      .trim();
  }
  if (typeof response.content === "string") return response.content;
  if (response.message?.content) return response.message.content;
  return JSON.stringify(response);
}

async function callOpenAiCompatible({ baseUrl, model, apiKey, temperature, timeoutMs, prompt }) {
  const url = `${baseUrl}/chat/completions`;
  const response = await fetchJsonWithTimeout(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature,
      messages: [
        { role: "system", content: "你是严谨的黑客松评审助手，输出必须是可解析的 JSON。" },
        { role: "user", content: prompt }
      ]
    })
  }, timeoutMs);

  return response.choices?.[0]?.message?.content || JSON.stringify(response);
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const response = await fetchWithTimeout(url, options, timeoutMs);
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`请求失败 ${response.status}: ${truncate(text, 1000)}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`接口返回不是 JSON: ${truncate(text, 1000)}`);
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function parseReviewJson(rawText) {
  const text = String(rawText || "").trim();
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(text.slice(start, end + 1));
    }
    throw new Error("模型返回内容无法解析为评审 JSON。");
  }
}

function normalizeReview(review, rawText) {
  const scores = review.scores || {};
  const normalizedScores = {
    innovation: clampScore(scores.innovation, 20),
    productValue: clampScore(scores.productValue, 20),
    technicalExecution: clampScore(scores.technicalExecution, 20),
    userExperience: clampScore(scores.userExperience, 15),
    completeness: clampScore(scores.completeness, 15),
    presentation: clampScore(scores.presentation, 10)
  };
  const computedTotal = Object.values(normalizedScores).reduce((sum, value) => sum + value, 0);

  return {
    summary: String(review.summary || "").trim() || "模型未给出总体判断。",
    strengths: normalizeStringList(review.strengths),
    risks: normalizeStringList(review.risks),
    questions: normalizeStringList(review.questions),
    suggestions: normalizeStringList(review.suggestions),
    scores: normalizedScores,
    totalScore: clampScore(review.totalScore ?? computedTotal, 100),
    verdict: String(review.verdict || "").trim() || "有潜力但需补强",
    confidence: String(review.confidence || "medium").trim(),
    rawText
  };
}

function normalizeStringList(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean).slice(0, 6);
  if (typeof value === "string" && value.trim()) return [value.trim()];
  return [];
}

function clampScore(value, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(max, Math.round(number)));
}

function trimTrailingSlash(value) {
  return String(value || "").replace(/\/+$/, "");
}

function truncate(value, maxLength) {
  const text = String(value || "");
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}\n...[truncated ${text.length - maxLength} chars]`;
}
