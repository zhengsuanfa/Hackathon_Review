import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const projectRoot = process.cwd();
const publicDir = path.join(projectRoot, "public");

loadDotEnv(path.join(projectRoot, ".env.local"));
loadDotEnv(path.join(projectRoot, ".env"));

const PORT = Number(process.env.PORT || 4173);
const DEFAULT_TIMEOUT_MS = Number(process.env.API_TIMEOUT_MS || 120000);
const INSPECT_TIMEOUT_MS = Number(process.env.INSPECT_TIMEOUT_MS || 12000);
const SERVERLESS_MODEL_TIMEOUT_MS = Number(process.env.SERVERLESS_MODEL_TIMEOUT_MS || 8500);
const MODEL_CHECK_TIMEOUT_MS = Number(process.env.MODEL_CHECK_TIMEOUT_MS || 6500);
const TEXT_LIMIT = 18000;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

const DEFAULT_TRACK_ID = "interactiveSpace";
const TRACK_CONFIGS = {
  interactiveSpace: {
    name: "赛道一 | 互动空间",
    anchor: "这个作品，别人会不会愿意再玩一次，并分享给他人。",
    note: "优先看创意玩法是否一眼成立、是否可直接体验、是否有再玩一次和分享冲动；技术复杂度不是主要加分项。",
    dimensions: [
      {
        key: "gameplayInteraction",
        label: "玩法与交互设计",
        max: 30,
        focus: "是否简单易上手；是否具备持续吸引力；是否有再玩一次的动机。"
      },
      {
        key: "creativeSurprise",
        label: "创意与惊喜感",
        max: 20,
        focus: "是否有新颖玩法或表达；是否带来没想到还能这样的瞬间。"
      },
      {
        key: "emotionNarrative",
        label: "情感与叙事体验",
        max: 15,
        focus: "是否有情绪表达或故事性；体验结束后是否留下记忆点。"
      },
      {
        key: "visualExpression",
        label: "视觉与表现力",
        max: 15,
        focus: "是否具有辨识度和点击吸引力；风格是否统一。"
      },
      {
        key: "sharePotential",
        label: "传播与分享潜力",
        max: 20,
        focus: "是否让人愿意主动分享；是否具备社交传播属性。"
      }
    ]
  },
  contentRebuild: {
    name: "赛道二 | 抖音精选-内容重构",
    anchor: "内容，是否被转化为用户能看懂、能学到、能用上的体验，并在过程中带来获得感与一定趣味性？",
    note: "优先看内容是否被转化为能力，而不是简单总结或展示；创意性的内容使用方式比工程复杂度更重要。",
    dimensions: [
      {
        key: "sceneInsight",
        label: "场景与问题洞察",
        max: 15,
        focus: "是否选取了有价值的内容场景；是否清楚目标用户；内容是否值得被转化。"
      },
      {
        key: "aiProductFit",
        label: "AI能力与产品结合",
        max: 20,
        focus: "AI是否参与内容理解、重构或转化；是否改变内容使用方式。"
      },
      {
        key: "experienceCompleteness",
        label: "体验完整性",
        max: 15,
        focus: "是否可被直接体验；是否形成从内容到使用的闭环。"
      },
      {
        key: "userValue",
        label: "用户价值感",
        max: 30,
        focus: "是否将内容转化为可理解、可判断或可执行的能力。"
      },
      {
        key: "innovationPotential",
        label: "创新性与延展潜力",
        max: 20,
        focus: "是否提出新的内容消费或使用方式；是否具备扩展空间。"
      }
    ]
  },
  feedAiExperience: {
    name: "赛道三 | AI体验",
    anchor: "用户在刷到的一瞬间，是否就能被打动、被满足，并自然产生一次互动或使用？",
    note: "优先判断刷到即懂、刷到即用、当下满足是否成立；避免用复杂功能替代瞬间体验。",
    dimensions: [
      {
        key: "sceneInsight",
        label: "场景与问题洞察",
        max: 20,
        focus: "是否精准命中某类人群的即时需求；是否清楚在哪一刻被刷到。"
      },
      {
        key: "aiProductFit",
        label: "AI能力与产品结合",
        max: 15,
        focus: "AI是否支撑即时决策或使用；是否参与体验形成。"
      },
      {
        key: "instantExperience",
        label: "体验完整性",
        max: 30,
        focus: "是否刷到即用；是否无需学习成本；是否在极短时间内完成交互。"
      },
      {
        key: "userValue",
        label: "用户价值感",
        max: 20,
        focus: "是否当下就有用；是否解决即时问题或提供即时满足。"
      },
      {
        key: "innovationPotential",
        label: "创新性与延展潜力",
        max: 15,
        focus: "是否具备持续更新或复访动机；是否让人期待再次刷到。"
      }
    ]
  },
  visualSearch: {
    name: "赛道四 | 视觉搜索",
    anchor: "是否围绕一个真实场景，把从用户触发到体验展开的过程讲清楚，并让人理解技术在其中是如何自然发挥作用的？",
    note: "优先看视觉触发场景、体验展开和用户价值是否自然闭环；技术能力要服务场景，不做单纯识别炫技。",
    dimensions: [
      {
        key: "sceneInsight",
        label: "场景与问题洞察",
        max: 15,
        focus: "是否构建真实且自然的视觉触发场景；是否贴近日常路径并说明为什么会用。"
      },
      {
        key: "aiProductFit",
        label: "AI能力与产品结合",
        max: 30,
        focus: "是否在关键环节合理使用视觉理解等AI能力；是否讲清技术如何支撑体验展开。"
      },
      {
        key: "experienceCompleteness",
        label: "体验完整性",
        max: 20,
        focus: "是否围绕完整用户旅程展开；从触发到持续探索是否自然连贯。"
      },
      {
        key: "userValue",
        label: "用户价值感",
        max: 20,
        focus: "是否帮助用户理解、启发、决策或延展兴趣；是否超越简单知道是什么。"
      },
      {
        key: "innovationPotential",
        label: "创新性与延展潜力",
        max: 15,
        focus: "是否提出新的视觉交互方式或体验路径；是否具备扩展为产品的可能性。"
      }
    ]
  }
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);
    const apiResult = await handleApiRequest({
      method: req.method,
      pathname: url.pathname,
      body: req.method === "POST" ? await readBody(req) : ""
    });

    if (apiResult) {
      return sendJson(res, apiResult.body, apiResult.status);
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

if (process.argv[1] && path.basename(process.argv[1]) === "server.js") {
  server.listen(PORT, () => {
    console.log(`Hackathon Review Board running at http://localhost:${PORT}`);
  });
}

export async function handleApiRequest({ method, pathname, body = "" }) {
  if (!String(pathname || "").startsWith("/api/")) return null;

  if (method === "GET" && pathname === "/api/config") {
    return {
      status: 200,
      body: {
        provider: process.env.LLM_PROVIDER || "anthropic",
        baseUrl: process.env.ANTHROPIC_BASE_URL || "",
        model: process.env.ANTHROPIC_MODEL || process.env.ANTHROPIC_DEFAULT_OPUS_MODEL || "",
        timeoutMs: getEffectiveModelTimeout(DEFAULT_TIMEOUT_MS),
        hasToken: Boolean(process.env.ANTHROPIC_AUTH_TOKEN)
      }
    };
  }

  if (method === "POST" && pathname === "/api/inspect") {
    const payload = JSON.parse(body || "{}");
    return { status: 200, body: await inspectSubmission(payload) };
  }

  if (method === "POST" && pathname === "/api/review") {
    const payload = JSON.parse(body || "{}");
    return { status: 200, body: await reviewSubmission(payload) };
  }

  if (method === "POST" && pathname === "/api/model-check") {
    const payload = JSON.parse(body || "{}");
    return { status: 200, body: await checkModelAvailability(payload) };
  }

  return { status: 404, body: { error: "API route not found" } };
}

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
  const track = getTrackConfig(payload.trackId);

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
    trackId: track.id,
    trackName: track.name,
    anchor: track.anchor,
    rubric: track.dimensions,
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
  const track = getTrackConfig(submission.trackId);

  if (!submission.contextText) throw new Error("缺少作品上下文，请先读取作品。");
  if (!judge.name || !judge.skillPrompt) throw new Error("缺少评委配置。");

  const runtimeConfig = getRuntimeModelConfig(modelConfig);

  if (!runtimeConfig.baseUrl || !runtimeConfig.model || !runtimeConfig.apiKey) {
    throw new Error("模型配置不完整：需要 Base URL、模型名和 API Key。");
  }

  const prompt = buildJudgePrompt(submission, judge, track);
  const startedAt = Date.now();
  const rawText = runtimeConfig.provider === "openai"
    ? await callOpenAiCompatible({ ...runtimeConfig, prompt, maxTokens: 1600 })
    : await callAnthropicCompatible({ ...runtimeConfig, prompt, maxTokens: 1600 });

  const parsed = parseReviewJson(rawText);
  return {
    judgeId: judge.id,
    judgeName: judge.name,
    role: judge.role,
    elapsedMs: Date.now() - startedAt,
    rawText,
    review: normalizeReview(parsed, rawText, track)
  };
}

async function checkModelAvailability(payload) {
  const runtimeConfig = getRuntimeModelConfig(payload.modelConfig || payload || {});

  if (!runtimeConfig.baseUrl || !runtimeConfig.model || !runtimeConfig.apiKey) {
    return {
      available: false,
      status: "missing_config",
      message: "模型配置不完整：需要 Base URL、模型名和 API Key。",
      provider: runtimeConfig.provider,
      model: runtimeConfig.model,
      timeoutMs: runtimeConfig.timeoutMs
    };
  }

  const startedAt = Date.now();
  try {
    const prompt = "请只回复 OK 两个字母，用于检测模型接口是否可用。";
    const text = runtimeConfig.provider === "openai"
      ? await callOpenAiCompatible({ ...runtimeConfig, prompt, maxTokens: 32, timeoutMs: Math.min(runtimeConfig.timeoutMs, MODEL_CHECK_TIMEOUT_MS) })
      : await callAnthropicCompatible({ ...runtimeConfig, prompt, maxTokens: 32, timeoutMs: Math.min(runtimeConfig.timeoutMs, MODEL_CHECK_TIMEOUT_MS) });

    return {
      available: true,
      status: "available",
      message: "模型可用。",
      provider: runtimeConfig.provider,
      model: runtimeConfig.model,
      timeoutMs: Math.min(runtimeConfig.timeoutMs, MODEL_CHECK_TIMEOUT_MS),
      elapsedMs: Date.now() - startedAt,
      sample: truncate(text, 120)
    };
  } catch (error) {
    return {
      available: false,
      status: "unavailable",
      message: normalizeModelError(error, Math.min(runtimeConfig.timeoutMs, MODEL_CHECK_TIMEOUT_MS)),
      provider: runtimeConfig.provider,
      model: runtimeConfig.model,
      timeoutMs: Math.min(runtimeConfig.timeoutMs, MODEL_CHECK_TIMEOUT_MS),
      elapsedMs: Date.now() - startedAt
    };
  }
}

function buildJudgePrompt(submission, judge, track) {
  const rubricLines = track.dimensions
    .map((dimension) => `- ${dimension.key}: ${dimension.label}，0-${dimension.max} 分。关注点：${dimension.focus}`)
    .join("\n");
  const scoreShape = track.dimensions
    .map((dimension) => `    "${dimension.key}": 0`)
    .join(",\n");

  return `你正在担任黑客松作品评审。请基于下面的作品信息进行独立评审，不要假设你已经浏览了无法访问的页面；如果信息不足，请在风险或追问中说明。

赛道: ${track.name}
评审锚点（最重要）: ${track.anchor}
赛道评审提醒: ${track.note}
赵老师补充: 每个赛道的评审锚点最重要；交流赛重点看创意。技术实现没那么重要，技术只用于判断作品是否可体验、AI能力是否自然支撑核心体验，不要因为工程复杂就高分，也不要因为技术简单但创意强就压分。

评委姓名: ${judge.name}
评委角色: ${judge.role || ""}
当前赛道下该评委的侧重点:
${judge.trackFocus || "请结合当前赛道锚点，给出独立于其他评委的专业判断。"}

评委评审偏好 / Skill:
${judge.skillPrompt}

评分维度，总分 100:
${rubricLines}

请只输出合法 JSON，不要输出 Markdown，不要用代码块。JSON 结构必须是:
{
  "summary": "一句话总体判断",
  "strengths": ["亮点1", "亮点2"],
  "risks": ["风险1", "风险2"],
  "questions": ["需要追问的问题1"],
  "suggestions": ["改进建议1", "改进建议2"],
  "scores": {
${scoreShape}
  },
  "totalScore": 0,
  "verdict": "进入下一轮 / 有潜力但需补强 / 暂不推荐",
  "confidence": "high / medium / low"
}

作品信息:
${submission.contextText}`;
}

async function callAnthropicCompatible({ baseUrl, model, apiKey, temperature, timeoutMs, prompt, maxTokens = 2200 }) {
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
      max_tokens: maxTokens,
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

async function callOpenAiCompatible({ baseUrl, model, apiKey, temperature, timeoutMs, prompt, maxTokens = 2200 }) {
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
      max_tokens: maxTokens,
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
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(`模型请求超时（${timeoutMs}ms）。`);
    }
    throw error;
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

function normalizeReview(review, rawText, track) {
  const scores = review.scores || {};
  const normalizedScores = Object.fromEntries(
    track.dimensions.map((dimension) => [dimension.key, clampScore(scores[dimension.key], dimension.max)])
  );
  const computedTotal = Object.values(normalizedScores).reduce((sum, value) => sum + value, 0);

  return {
    trackId: track.id,
    trackName: track.name,
    anchor: track.anchor,
    rubric: track.dimensions,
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

function getRuntimeModelConfig(modelConfig = {}) {
  return {
    provider: modelConfig.provider || process.env.LLM_PROVIDER || "anthropic",
    baseUrl: trimTrailingSlash(modelConfig.baseUrl || process.env.ANTHROPIC_BASE_URL || ""),
    model: modelConfig.model || process.env.ANTHROPIC_MODEL || process.env.ANTHROPIC_DEFAULT_OPUS_MODEL || "",
    apiKey: modelConfig.apiKey || process.env.ANTHROPIC_AUTH_TOKEN || "",
    temperature: Number(modelConfig.temperature ?? 0.35),
    timeoutMs: getEffectiveModelTimeout(modelConfig.timeoutMs || DEFAULT_TIMEOUT_MS)
  };
}

function getEffectiveModelTimeout(timeoutMs) {
  const requested = Number(timeoutMs || DEFAULT_TIMEOUT_MS);
  if (!Number.isFinite(requested) || requested <= 0) return DEFAULT_TIMEOUT_MS;
  if (!isServerlessRuntime()) return requested;
  return Math.min(requested, SERVERLESS_MODEL_TIMEOUT_MS);
}

function isServerlessRuntime() {
  return Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY || process.env.NETLIFY_DEV);
}

function normalizeModelError(error, timeoutMs) {
  const message = String(error?.message || error || "模型检测失败。");
  if (message.includes("超时") || message.includes("aborted")) {
    return `${message} 如果线上使用 Netlify，同步 Function 需要模型在约 ${timeoutMs}ms 内返回。`;
  }
  return message;
}

function getTrackConfig(trackId) {
  const id = String(trackId || DEFAULT_TRACK_ID);
  const source = TRACK_CONFIGS[id] || TRACK_CONFIGS[DEFAULT_TRACK_ID];
  return { id: TRACK_CONFIGS[id] ? id : DEFAULT_TRACK_ID, ...source };
}

function truncate(value, maxLength) {
  const text = String(value || "");
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}\n...[truncated ${text.length - maxLength} chars]`;
}
