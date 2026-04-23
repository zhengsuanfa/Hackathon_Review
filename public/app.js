const DEFAULT_JUDGES = [
  {
    id: "product",
    name: "产品体验评委",
    avatar: "UX",
    color: "#0f766e",
    role: "用户价值与产品体验",
    enabled: true,
    skillPrompt: "你重点评估作品是否真正解决了明确用户问题，交互路径是否顺畅，Demo 是否让人快速理解价值。你不被概念包装打动，更关注用户能否立刻使用、愿不愿意继续使用、核心场景是否成立。"
  },
  {
    id: "technical",
    name: "技术架构评委",
    avatar: "DEV",
    color: "#2f5f98",
    role: "工程实现与技术风险",
    enabled: true,
    skillPrompt: "你重点评估技术实现的真实性、复杂度、稳定性和可扩展性。你会从 README、代码结构、技术栈、Demo 可访问性中判断团队是否真的做出了可运行系统，并指出工程短板。"
  },
  {
    id: "business",
    name: "商业价值评委",
    avatar: "BD",
    color: "#b7791f",
    role: "市场机会与落地潜力",
    enabled: true,
    skillPrompt: "你重点评估目标用户、需求强度、商业化路径和传播潜力。你会判断这个作品是一次性 Demo，还是有机会成为真实产品，并给出最关键的商业验证建议。"
  },
  {
    id: "innovation",
    name: "创新表达评委",
    avatar: "IN",
    color: "#b34535",
    role: "创新性与叙事表达",
    enabled: true,
    skillPrompt: "你重点评估作品有没有新角度、新组合或新体验，以及演示叙事是否清晰有记忆点。你会区分真正的创新和普通功能堆叠，并指出最适合舞台展示的亮点。"
  },
  {
    id: "hackathon",
    name: "黑客松完成度评委",
    avatar: "HK",
    color: "#4d7c3f",
    role: "现场完成度与比赛表现",
    enabled: true,
    skillPrompt: "你重点评估作品在黑客松语境下的完成度、可演示性、时间投入产出比和获奖竞争力。你会直接判断它是否像一个可以现场打动评委的作品。"
  }
];

const SCORE_LABELS = {
  innovation: ["创新性", 20],
  productValue: ["产品价值", 20],
  technicalExecution: ["技术实现", 20],
  userExperience: ["用户体验", 15],
  completeness: ["完成度", 15],
  presentation: ["表达 Demo", 10]
};

const state = {
  judges: loadJudges(),
  submission: null,
  reviews: [],
  isReviewing: false
};

const els = {
  submissionForm: document.querySelector("#submissionForm"),
  projectTitle: document.querySelector("#projectTitle"),
  repoUrl: document.querySelector("#repoUrl"),
  demoUrl: document.querySelector("#demoUrl"),
  submissionStatus: document.querySelector("#submissionStatus"),
  submissionPreview: document.querySelector("#submissionPreview"),
  judgesList: document.querySelector("#judgesList"),
  judgeCount: document.querySelector("#judgeCount"),
  addJudgeButton: document.querySelector("#addJudgeButton"),
  resetJudgesButton: document.querySelector("#resetJudgesButton"),
  startReviewButton: document.querySelector("#startReviewButton"),
  provider: document.querySelector("#provider"),
  baseUrl: document.querySelector("#baseUrl"),
  modelName: document.querySelector("#modelName"),
  apiKeyOverride: document.querySelector("#apiKeyOverride"),
  temperature: document.querySelector("#temperature"),
  timeoutMs: document.querySelector("#timeoutMs"),
  modelStatus: document.querySelector("#modelStatus"),
  scoreboard: document.querySelector("#scoreboard"),
  averageScore: document.querySelector("#averageScore"),
  highScore: document.querySelector("#highScore"),
  reviewedCount: document.querySelector("#reviewedCount"),
  reviewTimeline: document.querySelector("#reviewTimeline"),
  judgeDialog: document.querySelector("#judgeDialog"),
  judgeForm: document.querySelector("#judgeForm"),
  judgeDialogTitle: document.querySelector("#judgeDialogTitle"),
  editingJudgeId: document.querySelector("#editingJudgeId"),
  judgeName: document.querySelector("#judgeName"),
  judgeAvatar: document.querySelector("#judgeAvatar"),
  judgeRole: document.querySelector("#judgeRole"),
  judgeSkill: document.querySelector("#judgeSkill"),
  saveJudgeButton: document.querySelector("#saveJudgeButton"),
  deleteJudgeButton: document.querySelector("#deleteJudgeButton")
};

init();

async function init() {
  renderJudges();
  renderReviewTimeline();
  bindEvents();
  await loadModelConfig();
}

function bindEvents() {
  els.submissionForm.addEventListener("submit", inspectSubmission);
  els.addJudgeButton.addEventListener("click", () => openJudgeDialog(createJudge()));
  els.resetJudgesButton.addEventListener("click", resetJudges);
  els.startReviewButton.addEventListener("click", startReview);
  els.judgeForm.addEventListener("submit", saveJudge);
  els.deleteJudgeButton.addEventListener("click", deleteEditingJudge);
}

async function loadModelConfig() {
  try {
    const config = await apiGet("/api/config");
    els.provider.value = config.provider || "anthropic";
    els.baseUrl.value = config.baseUrl || "";
    els.modelName.value = config.model || "";
    els.timeoutMs.value = config.timeoutMs || 3000000;
    els.modelStatus.className = `status-box ${config.hasToken ? "good" : "error"}`;
    els.modelStatus.textContent = config.hasToken
      ? "本地模型 key 已配置，前端不会显示密钥。"
      : "本地未检测到模型 key，请在 .env.local 或临时覆盖中填写。";
  } catch (error) {
    els.modelStatus.className = "status-box error";
    els.modelStatus.textContent = error.message;
  }
}

function loadJudges() {
  try {
    const saved = JSON.parse(localStorage.getItem("hackathon-review-judges") || "null");
    return Array.isArray(saved) && saved.length ? saved : structuredClone(DEFAULT_JUDGES);
  } catch {
    return structuredClone(DEFAULT_JUDGES);
  }
}

function persistJudges() {
  localStorage.setItem("hackathon-review-judges", JSON.stringify(state.judges));
}

function renderJudges() {
  els.judgeCount.textContent = `${state.judges.filter((judge) => judge.enabled).length}/${state.judges.length} 位启用`;
  els.judgesList.replaceChildren();
  for (const judge of state.judges) {
    const card = document.createElement("article");
    card.className = `judge-card ${judge.enabled ? "" : "disabled"}`;

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.style.background = judge.color || "#1c1d1f";
    avatar.textContent = judge.avatar || judge.name.slice(0, 2);

    const main = document.createElement("div");
    main.className = "judge-main";
    main.innerHTML = `<h3></h3><p></p>`;
    main.querySelector("h3").textContent = judge.name;
    main.querySelector("p").textContent = judge.role;

    const actions = document.createElement("div");
    actions.className = "judge-actions";

    const toggle = document.createElement("label");
    toggle.className = "switch";
    toggle.title = "启用评委";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = judge.enabled;
    checkbox.addEventListener("change", () => {
      judge.enabled = checkbox.checked;
      persistJudges();
      renderJudges();
    });
    const knob = document.createElement("span");
    toggle.append(checkbox, knob);

    const edit = document.createElement("button");
    edit.className = "icon-button";
    edit.title = "编辑 Skill";
    edit.textContent = "✎";
    edit.addEventListener("click", () => openJudgeDialog(judge));

    actions.append(toggle, edit);
    card.append(avatar, main, actions);
    els.judgesList.append(card);
  }
}

function createJudge() {
  const id = `judge-${Date.now()}`;
  return {
    id,
    name: "新评委",
    avatar: "J",
    color: pickColor(state.judges.length),
    role: "自定义评审角色",
    enabled: true,
    skillPrompt: "请描述这个评委的关注点、评审偏好、打分方式和表达风格。"
  };
}

function pickColor(index) {
  return ["#0f766e", "#2f5f98", "#b7791f", "#b34535", "#4d7c3f", "#6f4a8e"][index % 6];
}

function openJudgeDialog(judge) {
  const exists = state.judges.some((item) => item.id === judge.id);
  els.judgeDialogTitle.textContent = exists ? "编辑评委" : "新增评委";
  els.editingJudgeId.value = judge.id;
  els.judgeName.value = judge.name;
  els.judgeAvatar.value = judge.avatar;
  els.judgeRole.value = judge.role;
  els.judgeSkill.value = judge.skillPrompt;
  els.deleteJudgeButton.classList.toggle("hidden", !exists);
  els.judgeDialog.showModal();
}

function saveJudge(event) {
  event.preventDefault();
  const id = els.editingJudgeId.value;
  const existing = state.judges.find((judge) => judge.id === id);
  const next = {
    id,
    name: els.judgeName.value.trim(),
    avatar: els.judgeAvatar.value.trim() || "J",
    role: els.judgeRole.value.trim(),
    skillPrompt: els.judgeSkill.value.trim(),
    color: existing?.color || pickColor(state.judges.length),
    enabled: existing?.enabled ?? true
  };

  if (existing) {
    Object.assign(existing, next);
  } else {
    state.judges.push(next);
  }
  persistJudges();
  renderJudges();
  els.judgeDialog.close();
}

function deleteEditingJudge() {
  const id = els.editingJudgeId.value;
  state.judges = state.judges.filter((judge) => judge.id !== id);
  persistJudges();
  renderJudges();
  els.judgeDialog.close();
}

function resetJudges() {
  state.judges = structuredClone(DEFAULT_JUDGES);
  persistJudges();
  renderJudges();
}

async function inspectSubmission(event) {
  event.preventDefault();
  setSubmissionStatus("正在读取仓库与 Demo 信息...", "muted");
  els.submissionPreview.classList.add("hidden");
  state.submission = null;
  state.reviews = [];
  renderReviewTimeline();
  renderScoreboard();

  try {
    const payload = {
      title: els.projectTitle.value,
      repoUrl: els.repoUrl.value,
      demoUrl: els.demoUrl.value
    };
    const inspected = await apiPost("/api/inspect", payload);
    state.submission = inspected;
    if (!els.projectTitle.value.trim()) els.projectTitle.value = inspected.title;
    renderSubmissionPreview(inspected);
    setSubmissionStatus("作品信息已读取，可以开始评审。", "good");
  } catch (error) {
    setSubmissionStatus(error.message, "error");
  }
}

function setSubmissionStatus(message, type) {
  els.submissionStatus.className = `status-box ${type || ""}`;
  els.submissionStatus.textContent = message;
}

function renderSubmissionPreview(submission) {
  const repo = submission.repo || {};
  const demo = submission.demoMeta || {};
  const rows = [
    ["作品", submission.title],
    ["仓库", repo.fullName || submission.repoUrl],
    ["技术", [repo.language, ...(repo.topics || []).slice(0, 4)].filter(Boolean).join(" · ") || "未识别"],
    ["README", submission.readme ? `${submission.readme.length.toLocaleString()} 字符` : "未读取到"],
    ["Demo", demo.reachable ? demo.title || "可访问" : "未确认可访问"]
  ];

  els.submissionPreview.replaceChildren(...rows.map(([label, value]) => {
    const row = document.createElement("div");
    row.className = "preview-row";
    const name = document.createElement("span");
    name.textContent = label;
    const content = document.createElement("strong");
    content.textContent = value;
    row.append(name, content);
    return row;
  }));
  els.submissionPreview.classList.remove("hidden");
}

async function startReview() {
  if (state.isReviewing) return;
  if (!state.submission) {
    setSubmissionStatus("请先读取作品信息。", "error");
    return;
  }

  const enabledJudges = state.judges.filter((judge) => judge.enabled);
  if (!enabledJudges.length) {
    els.reviewTimeline.innerHTML = `<div class="empty-state">至少启用一位评委。</div>`;
    return;
  }

  state.isReviewing = true;
  state.reviews = enabledJudges.map((judge) => ({ judge, status: "pending", response: null, error: "" }));
  renderReviewTimeline();
  renderScoreboard();
  els.startReviewButton.disabled = true;
  els.startReviewButton.textContent = "评审中";

  for (const reviewState of state.reviews) {
    reviewState.status = "running";
    renderReviewTimeline();
    try {
      reviewState.response = await apiPost("/api/review", {
        submission: state.submission,
        judge: reviewState.judge,
        modelConfig: getModelConfig()
      });
      reviewState.status = "done";
    } catch (error) {
      reviewState.status = "error";
      reviewState.error = error.message;
    }
    renderReviewTimeline();
    renderScoreboard();
  }

  state.isReviewing = false;
  els.startReviewButton.disabled = false;
  els.startReviewButton.textContent = "重新评审";
}

function getModelConfig() {
  return {
    provider: els.provider.value,
    baseUrl: els.baseUrl.value.trim(),
    model: els.modelName.value.trim(),
    apiKey: els.apiKeyOverride.value.trim(),
    temperature: Number(els.temperature.value || 0.35),
    timeoutMs: Number(els.timeoutMs.value || 3000000)
  };
}

function renderReviewTimeline() {
  els.reviewTimeline.replaceChildren();
  if (!state.reviews.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = state.submission ? "点击开始评审。" : "读取作品后开始评审。";
    els.reviewTimeline.append(empty);
    return;
  }

  for (const item of state.reviews) {
    els.reviewTimeline.append(renderReviewCard(item));
  }
}

function renderReviewCard(item) {
  const card = document.createElement("article");
  card.className = `review-card ${item.status === "running" ? "running" : ""}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.style.background = item.judge.color || "#1c1d1f";
  avatar.textContent = item.judge.avatar || item.judge.name.slice(0, 2);

  const content = document.createElement("div");
  content.className = "review-content";

  const review = item.response?.review;
  const score = review?.totalScore ?? (item.status === "done" ? "--" : "...");
  const statusText = {
    pending: "等待发言",
    running: "正在评审",
    done: item.response ? `${Math.round(item.response.elapsedMs / 1000)} 秒完成` : "已完成",
    error: "调用失败"
  }[item.status];

  const head = document.createElement("div");
  head.className = "review-head";
  const title = document.createElement("div");
  title.innerHTML = `<h3></h3><p></p>`;
  title.querySelector("h3").textContent = item.judge.name;
  title.querySelector("p").textContent = `${item.judge.role} · ${statusText}`;
  const scorePill = document.createElement("div");
  scorePill.className = "score-pill";
  scorePill.textContent = score;
  head.append(title, scorePill);
  content.append(head);

  if (item.status === "running") {
    const line = document.createElement("div");
    line.className = "loading-line";
    content.append(line);
  } else if (item.status === "error") {
    const error = document.createElement("div");
    error.className = "status-box error";
    error.textContent = item.error;
    content.append(error);
  } else if (review) {
    content.append(renderReviewBody(review));
  } else {
    const note = document.createElement("div");
    note.className = "status-box";
    note.textContent = "等待前一位评委完成。";
    content.append(note);
  }

  card.append(avatar, content);
  return card;
}

function renderReviewBody(review) {
  const fragment = document.createDocumentFragment();

  const verdict = document.createElement("div");
  verdict.className = "verdict";
  verdict.textContent = review.verdict || "有潜力但需补强";

  const summary = document.createElement("p");
  summary.className = "review-summary";
  summary.textContent = review.summary;

  fragment.append(verdict, summary, renderScores(review.scores));

  const grid = document.createElement("div");
  grid.className = "review-grid";
  grid.append(
    renderListBlock("亮点", review.strengths),
    renderListBlock("风险", review.risks),
    renderListBlock("追问", review.questions),
    renderListBlock("建议", review.suggestions)
  );
  fragment.append(grid);
  return fragment;
}

function renderScores(scores = {}) {
  const grid = document.createElement("div");
  grid.className = "scores-grid";
  for (const [key, [label, max]] of Object.entries(SCORE_LABELS)) {
    const item = document.createElement("div");
    item.className = "score-item";
    item.innerHTML = `<span></span><strong></strong>`;
    item.querySelector("span").textContent = `${label} / ${max}`;
    item.querySelector("strong").textContent = scores[key] ?? 0;
    grid.append(item);
  }
  return grid;
}

function renderListBlock(title, items = []) {
  const block = document.createElement("div");
  block.className = "review-block";
  const heading = document.createElement("h4");
  heading.textContent = title;
  const list = document.createElement("ul");
  const normalized = items.length ? items : ["未给出"];
  for (const item of normalized) {
    const li = document.createElement("li");
    li.textContent = item;
    list.append(li);
  }
  block.append(heading, list);
  return block;
}

function renderScoreboard() {
  const done = state.reviews.filter((item) => item.status === "done" && item.response?.review);
  if (!done.length) {
    els.scoreboard.classList.add("hidden");
    return;
  }
  const scores = done.map((item) => Number(item.response.review.totalScore || 0));
  const average = Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  const high = Math.max(...scores);
  els.averageScore.textContent = average;
  els.highScore.textContent = high;
  els.reviewedCount.textContent = `${done.length}/${state.reviews.length}`;
  els.scoreboard.classList.remove("hidden");
}

async function apiGet(path) {
  const response = await fetch(path);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "请求失败");
  return data;
}

async function apiPost(path, payload) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "请求失败");
  return data;
}

