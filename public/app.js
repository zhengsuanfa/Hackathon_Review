const TRACK_CONFIGS = {
  interactiveSpace: {
    name: "赛道一 | 互动空间",
    anchor: "这个作品，别人会不会愿意再玩一次，并分享给他人。",
    note: "优先看创意玩法是否一眼成立、是否可直接体验、是否有再玩一次和分享冲动；技术复杂度不是主要加分项。",
    dimensions: [
      ["gameplayInteraction", "玩法与交互设计", 30],
      ["creativeSurprise", "创意与惊喜感", 20],
      ["emotionNarrative", "情感与叙事体验", 15],
      ["visualExpression", "视觉与表现力", 15],
      ["sharePotential", "传播与分享潜力", 20]
    ]
  },
  contentRebuild: {
    name: "赛道二 | 抖音精选-内容重构",
    anchor: "内容，是否被转化为用户能看懂、能学到、能用上的体验，并在过程中带来获得感与一定趣味性？",
    note: "优先看内容是否被转化为能力，而不是简单总结或展示；创意性的内容使用方式比工程复杂度更重要。",
    dimensions: [
      ["sceneInsight", "场景与问题洞察", 15],
      ["aiProductFit", "AI能力与产品结合", 20],
      ["experienceCompleteness", "体验完整性", 15],
      ["userValue", "用户价值感", 30],
      ["innovationPotential", "创新性与延展潜力", 20]
    ]
  },
  feedAiExperience: {
    name: "赛道三 | AI体验",
    anchor: "用户在刷到的一瞬间，是否就能被打动、被满足，并自然产生一次互动或使用？",
    note: "优先判断刷到即懂、刷到即用、当下满足是否成立；避免用复杂功能替代瞬间体验。",
    dimensions: [
      ["sceneInsight", "场景与问题洞察", 20],
      ["aiProductFit", "AI能力与产品结合", 15],
      ["instantExperience", "体验完整性", 30],
      ["userValue", "用户价值感", 20],
      ["innovationPotential", "创新性与延展潜力", 15]
    ]
  },
  visualSearch: {
    name: "赛道四 | 视觉搜索",
    anchor: "是否围绕一个真实场景，把从用户触发到体验展开的过程讲清楚，并让人理解技术在其中是如何自然发挥作用的？",
    note: "优先看视觉触发场景、体验展开和用户价值是否自然闭环；技术能力要服务场景，不做单纯识别炫技。",
    dimensions: [
      ["sceneInsight", "场景与问题洞察", 15],
      ["aiProductFit", "AI能力与产品结合", 30],
      ["experienceCompleteness", "体验完整性", 20],
      ["userValue", "用户价值感", 20],
      ["innovationPotential", "创新性与延展潜力", 15]
    ]
  }
};

const DEFAULT_TRACK_ID = "interactiveSpace";
const JUDGES_STORAGE_KEY = "hackathon-review-judges-v2";

const TRACK_JUDGE_FOCUS = {
  interactiveSpace: {
    anchor: "只问一个核心问题：这个互动作品有没有让人再玩一次并分享的冲动。请围绕玩法吸引力、惊喜点和传播动机下判断。",
    experience: "从第一次点开作品的 10 秒体验评审：是否立即理解怎么玩，是否有反馈，是否想继续尝试。",
    aiFit: "关注 AI 是否帮助快速生成或增强互动创意，但不要把技术复杂度当成主要分数；AI 要服务好玩。",
    spread: "判断作品是否有适合转发给朋友的结果、过程、反转、挑战或社交话题。",
    innovation: "寻找最独特的玩法钩子，区分真正的新鲜体验和普通小游戏包装。"
  },
  contentRebuild: {
    anchor: "只问一个核心问题：内容有没有被转化为用户能看懂、能学到、能用上的体验，而不是停留在总结展示。",
    experience: "从学习者第一次使用评审：内容结构是否清楚，交互是否能降低理解成本，是否形成学习或执行闭环。",
    aiFit: "关注 AI 是否参与理解、重构、对比、转译或生成可执行流程，是否明显改变内容使用方式。",
    spread: "判断这个内容重构方式是否有获得感和趣味性，用户是否愿意把结果或学习路径分享给别人。",
    innovation: "寻找新的内容消费方式：是否把视频内容变成工具、流程、训练、对照或可复用能力。"
  },
  feedAiExperience: {
    anchor: "只问一个核心问题：用户刷到的一瞬间是否就被理解、被满足，并自然产生一次互动或使用。",
    experience: "从信息流首屏评审：是否无需解释即可理解，是否无需跳转即可使用，交互是否足够轻。",
    aiFit: "关注 AI 是否支撑即时生成、即时判断或即时选择；AI 必须服务刷到即用，而不是制造额外操作。",
    spread: "判断卡片是否有复访期待、状态更新感或可分享的即时结果，让人期待再次刷到。",
    innovation: "寻找新的信息流内容单元，而不是把普通工具塞进卡片里。"
  },
  visualSearch: {
    anchor: "只问一个核心问题：是否围绕真实视觉触发场景，讲清楚从看见到理解、探索、行动的完整过程。",
    experience: "从拍照、圈选或语音触发开始评审：用户路径是否自然，反馈是否快，是否支持继续追问或探索。",
    aiFit: "关注视觉理解、语音或多模态能力是否在关键路径发挥核心作用，并自然支撑体验展开。",
    spread: "判断结果是否能带来启发、惊喜、对比、建议或可传播内容，而不只是告诉用户这是什么。",
    innovation: "寻找新的视觉交互路径：看到之后还能做更多什么，是否有扩展成完整产品的潜力。"
  }
};

const DEFAULT_JUDGES = [
  {
    id: "anchor",
    name: "赛道锚点主评",
    avatar: "A",
    color: "#0f766e",
    role: "锚点命中与创意判断",
    enabled: true,
    skillPrompt: "你把当前赛道的评审锚点作为第一标准。请优先判断作品是否在那个关键问题上成立：互动空间看再玩与分享，内容重构看是否把内容变成能力，AI体验看刷到瞬间是否被满足，视觉搜索看真实场景与体验展开是否讲清楚。交流赛重点看创意，不以技术复杂度作为主要加分项。"
  },
  {
    id: "experience",
    name: "第一体验评委",
    avatar: "UX",
    color: "#2f5f98",
    role: "可体验性与第一感受",
    enabled: true,
    skillPrompt: "你从普通用户或现场评委第一次打开作品的角度评审。重点看是否一眼理解、是否愿意停留、交互是否顺、Demo 是否直接传达价值。技术只看它是否支撑体验成立，不因为工程复杂而额外拔高。"
  },
  {
    id: "aiFit",
    name: "AI结合评委",
    avatar: "AI",
    color: "#4d7c3f",
    role: "AI能力与场景结合",
    enabled: true,
    skillPrompt: "你评估 AI 是否自然参与作品关键路径，而不是为了使用 AI 而使用 AI。重点看 AI 是否让体验变得更懂用户、更可玩、更有用或更容易传播。技术实现细节不是核心，核心是 AI 能力是否让创意成立。"
  },
  {
    id: "spread",
    name: "传播表达评委",
    avatar: "SP",
    color: "#b7791f",
    role: "记忆点与分享动机",
    enabled: true,
    skillPrompt: "你重点看作品有没有一句话能讲清楚的创意记忆点，是否适合在交流赛现场被记住，是否具备分享、讨论、复访或二次传播的理由。请少谈商业模式，多谈创意表达和传播触发点。"
  },
  {
    id: "innovation",
    name: "创意潜力评委",
    avatar: "IN",
    color: "#b34535",
    role: "新意与延展空间",
    enabled: true,
    skillPrompt: "你重点判断这个作品是否有新角度、新组合或新体验，是否能让评委产生“这个点子有意思”的反应。请识别最强创意资产，也指出如果要更贴合赛道锚点，最应该补强哪一处。"
  }
];

const state = {
  judges: loadJudges(),
  submission: null,
  reviews: [],
  isReviewing: false,
  serverHasToken: false,
  modelCheck: {
    status: "unknown",
    signature: "",
    message: ""
  },
  modelCheckTimer: null
};

const els = {
  submissionForm: document.querySelector("#submissionForm"),
  projectTitle: document.querySelector("#projectTitle"),
  trackSelect: document.querySelector("#trackSelect"),
  trackAnchor: document.querySelector("#trackAnchor"),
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
  modelCheckButton: document.querySelector("#modelCheckButton"),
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
  renderTrackOptions();
  renderTrackAnchor();
  renderJudges();
  renderReviewTimeline();
  bindEvents();
  await loadModelConfig();
}

function bindEvents() {
  els.submissionForm.addEventListener("submit", inspectSubmission);
  els.trackSelect.addEventListener("change", handleTrackChange);
  els.addJudgeButton.addEventListener("click", () => openJudgeDialog(createJudge()));
  els.resetJudgesButton.addEventListener("click", resetJudges);
  els.startReviewButton.addEventListener("click", startReview);
  els.modelCheckButton.addEventListener("click", () => checkModelAvailability({ force: true }));
  for (const input of [els.provider, els.baseUrl, els.modelName, els.apiKeyOverride, els.temperature, els.timeoutMs]) {
    input.addEventListener("input", scheduleModelCheck);
    input.addEventListener("change", scheduleModelCheck);
  }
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
    state.serverHasToken = Boolean(config.hasToken);
    updateModelStatus(
      config.hasToken ? "unknown" : "unavailable",
      config.hasToken ? "检测中：后端已配置模型 key，正在验证接口可用性。" : "模型不可用：未检测到后端模型 key，请填写临时 API Key 或配置线上环境变量。"
    );
    scheduleModelCheck();
  } catch (error) {
    updateModelStatus("unavailable", error.message);
  }
}

function loadJudges() {
  try {
    const saved = JSON.parse(localStorage.getItem(JUDGES_STORAGE_KEY) || "null");
    return Array.isArray(saved) && saved.length ? saved : structuredClone(DEFAULT_JUDGES);
  } catch {
    return structuredClone(DEFAULT_JUDGES);
  }
}

function persistJudges() {
  localStorage.setItem(JUDGES_STORAGE_KEY, JSON.stringify(state.judges));
}

function renderTrackOptions() {
  els.trackSelect.replaceChildren();
  for (const [id, track] of Object.entries(TRACK_CONFIGS)) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = track.name;
    els.trackSelect.append(option);
  }
  els.trackSelect.value = DEFAULT_TRACK_ID;
}

function renderTrackAnchor() {
  const track = getSelectedTrack();
  els.trackAnchor.innerHTML = `<strong></strong><p></p>`;
  els.trackAnchor.querySelector("strong").textContent = `评审锚点：${track.anchor}`;
  els.trackAnchor.querySelector("p").textContent = track.note;
}

function handleTrackChange() {
  renderTrackAnchor();
  state.reviews = [];
  if (state.submission) {
    state.submission.trackId = els.trackSelect.value;
    state.submission.trackName = getSelectedTrack().name;
    state.submission.anchor = getSelectedTrack().anchor;
    state.submission.rubric = getSelectedTrack().dimensions.map(([key, label, max]) => ({ key, label, max }));
    renderSubmissionPreview(state.submission);
  }
  renderJudges();
  renderReviewTimeline();
  renderScoreboard();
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
    main.innerHTML = `<h3></h3><p class="judge-role"></p><p class="judge-focus"></p>`;
    main.querySelector("h3").textContent = judge.name;
    main.querySelector(".judge-role").textContent = judge.role;
    main.querySelector(".judge-focus").textContent = getTrackJudgeFocus(judge);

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
      trackId: els.trackSelect.value,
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
    ["赛道", submission.trackName || getSelectedTrack().name],
    ["锚点", submission.anchor || getSelectedTrack().anchor],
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

  const modelReady = await ensureModelReady();
  if (!modelReady) return;

  const enabledJudges = state.judges.filter((judge) => judge.enabled);
  if (!enabledJudges.length) {
    els.reviewTimeline.innerHTML = `<div class="empty-state">至少启用一位评委。</div>`;
    return;
  }

  state.isReviewing = true;
  state.reviews = enabledJudges.map((judge) => ({
    judge: { ...judge, trackFocus: getTrackJudgeFocus(judge) },
    status: "pending",
    response: null,
    error: ""
  }));
  renderReviewTimeline();
  renderScoreboard();
  els.startReviewButton.disabled = true;
  els.startReviewButton.textContent = "评审中";

  for (const reviewState of state.reviews) {
    reviewState.status = "running";
    renderReviewTimeline();
    try {
      reviewState.response = await apiPost("/api/review", {
        submission: { ...state.submission, trackId: els.trackSelect.value },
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

function scheduleModelCheck() {
  clearTimeout(state.modelCheckTimer);
  state.modelCheck.status = "unknown";
  state.modelCheck.signature = "";

  if (!hasCompleteModelConfig()) {
    updateModelStatus("unavailable", getMissingModelConfigMessage());
    return;
  }

  updateModelStatus("unknown", "模型配置已填写，等待自动检测。");
  state.modelCheckTimer = setTimeout(() => {
    checkModelAvailability({ force: true, quiet: true });
  }, 900);
}

async function ensureModelReady() {
  if (!hasCompleteModelConfig()) {
    updateModelStatus("unavailable", getMissingModelConfigMessage());
    return false;
  }

  const signature = getModelConfigSignature();
  if (state.modelCheck.status === "available" && state.modelCheck.signature === signature) {
    return true;
  }

  await checkModelAvailability({ force: true });
  return state.modelCheck.status === "available";
}

async function checkModelAvailability({ force = false, quiet = false } = {}) {
  clearTimeout(state.modelCheckTimer);

  if (!hasCompleteModelConfig()) {
    updateModelStatus("unavailable", getMissingModelConfigMessage());
    return false;
  }

  const signature = getModelConfigSignature();
  if (!force && state.modelCheck.status === "available" && state.modelCheck.signature === signature) {
    return true;
  }

  updateModelStatus("checking", quiet ? "正在自动检测模型可用性..." : "正在检测模型可用性...");
  els.modelCheckButton.disabled = true;

  try {
    const result = await apiPost("/api/model-check", { modelConfig: getModelConfig() });
    if (result.available) {
      const elapsed = Number.isFinite(result.elapsedMs) ? ` · ${result.elapsedMs}ms` : "";
      updateModelStatus("available", `模型可用：${result.model || els.modelName.value}${elapsed}`);
      state.modelCheck.signature = signature;
      return true;
    }

    updateModelStatus("unavailable", `模型不可用：${result.message || "检测失败。"}`);
    state.modelCheck.signature = signature;
    return false;
  } catch (error) {
    updateModelStatus("unavailable", `模型不可用：${error.message}`);
    state.modelCheck.signature = signature;
    return false;
  } finally {
    els.modelCheckButton.disabled = false;
  }
}

function updateModelStatus(status, message) {
  state.modelCheck.status = status;
  state.modelCheck.message = message;
  const className = {
    available: "good",
    unavailable: "error",
    checking: "checking",
    unknown: ""
  }[status] || "";
  const label = {
    available: "● 可用",
    unavailable: "● 不可用",
    checking: "● 检测中",
    unknown: "● 待检测"
  }[status] || "● 待检测";

  els.modelStatus.className = `status-box ${className}`;
  els.modelStatus.textContent = `${label}｜${message}`;
}

function hasCompleteModelConfig() {
  const config = getModelConfig();
  return Boolean(config.baseUrl && config.model && (config.apiKey || state.serverHasToken));
}

function getMissingModelConfigMessage() {
  const config = getModelConfig();
  if (!config.baseUrl || !config.model) return "模型不可用：请填写 Base URL 和模型名。";
  if (!config.apiKey && !state.serverHasToken) return "模型不可用：未检测到后端模型 key，请填写临时 API Key 或配置线上环境变量。";
  return "模型不可用：配置不完整。";
}

function getModelConfigSignature() {
  const config = getModelConfig();
  return [
    config.provider,
    config.baseUrl,
    config.model,
    config.temperature,
    config.timeoutMs,
    config.apiKey ? `override:${config.apiKey}` : `server:${state.serverHasToken}`
  ].join("|");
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

  const anchor = document.createElement("div");
  anchor.className = "review-anchor";
  anchor.textContent = review.anchor || getSelectedTrack().anchor;

  fragment.append(verdict, anchor, summary, renderScores(review));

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

function renderScores(review = {}) {
  const grid = document.createElement("div");
  grid.className = "scores-grid";
  const scores = review.scores || {};
  for (const { key, label, max } of getScoreDimensions(review)) {
    const item = document.createElement("div");
    item.className = "score-item";
    item.innerHTML = `<span></span><strong></strong>`;
    item.querySelector("span").textContent = `${label} / ${max}`;
    item.querySelector("strong").textContent = scores[key] ?? 0;
    grid.append(item);
  }
  return grid;
}

function getScoreDimensions(review = {}) {
  if (Array.isArray(review.rubric) && review.rubric.length) {
    return review.rubric.map((dimension) => ({
      key: dimension.key,
      label: dimension.label,
      max: dimension.max
    }));
  }
  return getSelectedTrack().dimensions.map(([key, label, max]) => ({ key, label, max }));
}

function getSelectedTrack() {
  return TRACK_CONFIGS[els.trackSelect?.value] || TRACK_CONFIGS[DEFAULT_TRACK_ID];
}

function getSelectedTrackId() {
  return els.trackSelect?.value || DEFAULT_TRACK_ID;
}

function getTrackJudgeFocus(judge) {
  const focus = TRACK_JUDGE_FOCUS[getSelectedTrackId()]?.[judge.id];
  if (focus) return focus;
  return `请结合${getSelectedTrack().name}的评审锚点，给出区别于其他评委的独立判断。`;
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
  return parseApiResponse(response);
}

async function apiPost(path, payload) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseApiResponse(response);
}

async function parseApiResponse(response) {
  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text || `请求失败：HTTP ${response.status}` };
  }
  if (!response.ok) throw new Error(data.error || `请求失败：HTTP ${response.status}`);
  return data;
}
