import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://fhqpwznhogbevlvmezhr.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZocXB3em5ob2diZXZsdm1lemhyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyMjU1MTksImV4cCI6MjA5NDgwMTUxOX0.qvBxLBdZj-0NidBBTPpNy7kbn9CK_9R7Q96jTvy7erE";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const DEFAULT_PURPOSES = ["Work", "Study", "Personal"];
const PRIORITY_LABELS = {
  3: "높음",
  2: "보통",
  1: "낮음",
};

const HEATMAP_LEVELS = [
  "rgba(17, 24, 42, 1)",
  "rgba(139, 211, 255, 0.18)",
  "rgba(139, 211, 255, 0.34)",
  "rgba(139, 211, 255, 0.58)",
  "rgba(139, 211, 255, 0.9)",
];

const elements = {
  authTitle: document.getElementById("authTitle"),
  authEmail: document.getElementById("authEmail"),
  authPassword: document.getElementById("authPassword"),
  signInBtn: document.getElementById("signInBtn"),
  signUpBtn: document.getElementById("signUpBtn"),
  signOutBtn: document.getElementById("signOutBtn"),
  googleLoginBtn: document.getElementById("googleLoginBtn"),
  githubLoginBtn: document.getElementById("githubLoginBtn"),
  authToggleBtn: document.getElementById("authToggleBtn"),
  authPanel: document.querySelector(".auth-panel"),
  supabaseUrl: document.getElementById("supabaseUrl"),
  connectionSession: document.getElementById("connectionSession"),
  connectionData: document.getElementById("connectionData"),
  connectionError: document.getElementById("connectionError"),
  authStatus: document.getElementById("authStatus"),
  overallRate: document.getElementById("overallRate"),
  overallCount: document.getElementById("overallCount"),
  todayCount: document.getElementById("todayCount"),
  todayRatio: document.getElementById("todayRatio"),
  purposeCount: document.getElementById("purposeCount"),
  todoForm: document.getElementById("todoForm"),
  todoTitle: document.getElementById("todoTitle"),
  todoPurpose: document.getElementById("todoPurpose"),
  todoPriority: document.getElementById("todoPriority"),
  purposeForm: document.getElementById("purposeForm"),
  purposeName: document.getElementById("purposeName"),
  heatmapGrid: document.getElementById("heatmapGrid"),
  heatmapMeta: document.getElementById("heatmapMeta"),
  heatmapLegend: document.getElementById("heatmapLegend"),
  heatmapPurposeFilter: document.getElementById("heatmapPurposeFilter"),
  board: document.getElementById("board"),
  allList: document.getElementById("allList"),
  listSortBy: document.getElementById("listSortBy"),
};

const state = {
  session: null,
  user: null,
  purposes: [],
  tasks: [],
  loading: true,
  error: null,
};

let heatmapPurposeId = "all";
let draggingTaskId = null;
let authChangeInFlight = false;
let listSortBy = "purpose";

bootstrap();

async function bootstrap() {
  wireEvents();

  const { data } = await supabase.auth.getSession();
  await applySession(data.session);

  supabase.auth.onAuthStateChange(async (_event, session) => {
    if (authChangeInFlight) return;
    authChangeInFlight = true;
    try {
      await applySession(session);
    } finally {
      authChangeInFlight = false;
    }
  });
}

async function applySession(session) {
  state.session = session;
  state.user = session?.user ?? null;
  state.error = null;

  if (!state.user) {
    state.loading = false;
    state.purposes = [];
    state.tasks = [];
    render();
    return;
  }

  state.loading = true;
  render();

  try {
    await ensureSeedData();
    await reloadData();
  } catch (error) {
    state.error = error instanceof Error ? error.message : String(error);
    state.purposes = [];
    state.tasks = [];
  } finally {
    state.loading = false;
    render();
  }
}

function wireEvents() {
  elements.signInBtn.addEventListener("click", signIn);
  elements.signUpBtn.addEventListener("click", signUp);
  elements.signOutBtn.addEventListener("click", signOut);
  elements.googleLoginBtn.addEventListener("click", signInWithGoogle);
  elements.githubLoginBtn.addEventListener("click", signInWithGithub);

  elements.authToggleBtn.addEventListener("click", () => {
    elements.authPanel.classList.toggle("collapsed");
    elements.authToggleBtn.textContent = elements.authPanel.classList.contains("collapsed") ? "+" : "−";
  });

  elements.todoForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!state.user) return;

    const title = elements.todoTitle.value.trim();
    if (!title) return;

    const purposeId = elements.todoPurpose.value;
    const priority = Number(elements.todoPriority.value);

    try {
      await addTask({ title, purposeId, priority });
      elements.todoTitle.value = "";
      elements.todoTitle.focus();
      await reloadData();
    } catch (error) {
      state.error = error instanceof Error ? error.message : String(error);
      render();
    }
  });

  elements.purposeForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!state.user) return;

    const name = elements.purposeName.value.trim();
    if (!name) return;

    try {
      await addPurpose(name);
      elements.purposeName.value = "";
      await reloadData();
    } catch (error) {
      state.error = error instanceof Error ? error.message : String(error);
      render();
    }
  });

  elements.heatmapPurposeFilter.addEventListener("change", (event) => {
    heatmapPurposeId = event.target.value;
    renderHeatmap();
  });

  elements.listSortBy.addEventListener("change", (event) => {
    listSortBy = event.target.value;
    renderAllList();
  });

  elements.board.addEventListener("change", async (event) => {
    const target = event.target;
    const card = target.closest(".task-card");
    if (!card) return;

    if (target.matches(".task-check")) {
      try {
        await toggleTaskDone(card.dataset.taskId, target.checked);
        await reloadData();
      } catch (error) {
        state.error = error instanceof Error ? error.message : String(error);
        render();
      }
      return;
    }

    if (target.matches(".task-priority")) {
      const task = findTask(card.dataset.taskId);
      if (!task) return;
      if (Number(target.value) === task.priority) return;
      try {
        await moveTask(task.id, task.purpose_id, Number(target.value), null);
        await reloadData();
      } catch (error) {
        state.error = error instanceof Error ? error.message : String(error);
        render();
      }
      return;
    }

    if (target.matches("[data-purpose-name]")) {
      const purpose = state.purposes.find((item) => item.id === target.dataset.purposeName);
      if (!purpose) return;

      const name = target.value.trim();
      if (!name) {
        target.value = purpose.name;
        return;
      }

      try {
        await renamePurpose(purpose.id, name);
        await reloadData();
      } catch (error) {
        state.error = error instanceof Error ? error.message : String(error);
        render();
      }
    }
  });

  elements.board.addEventListener("click", async (event) => {
    const addButton = event.target.closest("[data-purpose-add]");
    if (addButton) {
      const purposeId = addButton.getAttribute("data-purpose-add");
      if (!state.user) return;
      elements.todoPurpose.value = purposeId;
      elements.todoTitle.focus();
      return;
    }

    const deleteButton = event.target.closest(".task-delete");
    if (deleteButton) {
      const card = deleteButton.closest(".task-card");
      if (!card) return;
      try {
        await deleteTask(card.dataset.taskId);
        await reloadData();
      } catch (error) {
        state.error = error instanceof Error ? error.message : String(error);
        render();
      }
      return;
    }

    const card = event.target.closest(".task-card");
    if (!card) return;

    const interactive = event.target.closest("button, input, select, label");
    if (interactive) return;

    const task = findTask(card.dataset.taskId);
    if (!task) return;

    try {
      await toggleTaskDone(task.id, !task.is_done);
      await reloadData();
    } catch (error) {
      state.error = error instanceof Error ? error.message : String(error);
      render();
    }
  });

  elements.board.addEventListener("dragstart", (event) => {
    const card = event.target.closest(".task-card");
    if (!card) return;
    draggingTaskId = card.dataset.taskId;
    card.classList.add("is-dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", card.dataset.taskId);
  });

  elements.board.addEventListener("dragend", () => {
    draggingTaskId = null;
    document.querySelectorAll(".task-card.is-dragging").forEach((card) => card.classList.remove("is-dragging"));
    document.querySelectorAll(".lane-drop.is-over").forEach((lane) => lane.classList.remove("is-over"));
  });

  elements.board.addEventListener("dragover", (event) => {
    const lane = event.target.closest(".lane-drop");
    if (!lane) return;
    event.preventDefault();
    lane.classList.add("is-over");
    event.dataTransfer.dropEffect = "move";
  });

  elements.board.addEventListener("dragleave", (event) => {
    const lane = event.target.closest(".lane-drop");
    if (lane) lane.classList.remove("is-over");
  });

  elements.board.addEventListener("drop", async (event) => {
    const lane = event.target.closest(".lane-drop");
    if (!lane) return;
    event.preventDefault();
    lane.classList.remove("is-over");

    const taskId = event.dataTransfer.getData("text/plain") || draggingTaskId;
    if (!taskId) return;

    const taskCard = event.target.closest(".task-card");
    if (taskCard && taskCard.dataset.taskId === taskId) return;
    const beforeTaskId = taskCard && taskCard.dataset.taskId !== taskId ? taskCard.dataset.taskId : null;

    try {
      await moveTask(taskId, lane.dataset.purposeId, Number(lane.dataset.priority), beforeTaskId);
      await reloadData();
    } catch (error) {
      state.error = error instanceof Error ? error.message : String(error);
      render();
    }
  });

  elements.allList.addEventListener("click", async (event) => {
    const toggleButton = event.target.closest("[data-list-toggle]");
    if (toggleButton) {
      const id = toggleButton.getAttribute("data-list-toggle");
      const task = findTask(id);
      if (!task) return;
      try {
        await toggleTaskDone(id, !task.is_done);
        await reloadData();
      } catch (error) {
        state.error = error instanceof Error ? error.message : String(error);
        render();
      }
      return;
    }

    const deleteButton = event.target.closest("[data-list-delete]");
    if (deleteButton) {
      try {
        await deleteTask(deleteButton.getAttribute("data-list-delete"));
        await reloadData();
      } catch (error) {
        state.error = error instanceof Error ? error.message : String(error);
        render();
      }
    }
  });
}

async function signIn() {
  const email = elements.authEmail.value.trim();
  const password = elements.authPassword.value;
  if (!email || !password) {
    state.error = "이메일과 비밀번호를 입력하세요.";
    render();
    return;
  }

  state.loading = true;
  render();

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    state.loading = false;
    state.error = error.message;
    render();
    return;
  }

  state.loading = false;
}

async function signUp() {
  const email = elements.authEmail.value.trim();
  const password = elements.authPassword.value;
  if (!email || !password) {
    state.error = "이메일과 비밀번호를 입력하세요.";
    render();
    return;
  }

  state.loading = true;
  render();

  const { error } = await supabase.auth.signUp({ email, password });
  if (error) {
    state.loading = false;
    state.error = error.message;
    render();
    return;
  }

  state.loading = false;
  state.error = "회원가입 요청을 보냈습니다. 이메일 확인이 필요할 수 있습니다.";
  render();
}

async function signOut() {
  state.loading = true;
  render();
  const { error } = await supabase.auth.signOut();
  state.loading = false;
  if (error) {
    state.error = error.message;
    render();
  }
}

async function signInWithGoogle() {
  state.loading = true;
  render();

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.origin + window.location.pathname,
    },
  });

  if (error) {
    state.loading = false;
    state.error = error.message;
    render();
  }
}

async function signInWithGithub() {
  state.loading = true;
  render();

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: {
      redirectTo: window.location.origin + window.location.pathname,
    },
  });

  if (error) {
    state.loading = false;
    state.error = error.message;
    render();
  }
}

async function ensureSeedData() {
  if (!state.user) return;

  const { data: purposes, error } = await supabase
    .from("purposes")
    .select("id")
    .eq("user_id", state.user.id)
    .limit(1);

  if (error) throw error;

  if (purposes && purposes.length) return;

  const payload = DEFAULT_PURPOSES.map((name, index) => ({
    user_id: state.user.id,
    name,
    sort_order: index + 1,
  }));

  const { error: insertError } = await supabase.from("purposes").insert(payload);
  if (insertError) throw insertError;
}

async function reloadData() {
  if (!state.user) {
    state.purposes = [];
    state.tasks = [];
    render();
    return;
  }

  const { data: purposes, error: purposeError } = await supabase
    .from("purposes")
    .select("id, user_id, name, sort_order, color, is_archived, created_at, updated_at")
    .eq("user_id", state.user.id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (purposeError) throw purposeError;

  const { data: tasks, error: taskError } = await supabase
    .from("tasks")
    .select("id, user_id, purpose_id, title, description, priority, sort_order, is_done, created_at, updated_at, completed_at")
    .eq("user_id", state.user.id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (taskError) throw taskError;

  state.purposes = purposes ?? [];
  state.tasks = tasks ?? [];
  state.error = null;

  if (heatmapPurposeId !== "all" && !state.purposes.some((purpose) => purpose.id === heatmapPurposeId)) {
    heatmapPurposeId = "all";
  }

  render();
}

async function addPurpose(name) {
  const sortOrder = (state.purposes.at(-1)?.sort_order ?? 0) + 1;

  const { error } = await supabase.from("purposes").insert({
    user_id: state.user.id,
    name,
    sort_order: sortOrder,
  });

  if (error) throw error;
}

async function renamePurpose(id, name) {
  const { error } = await supabase
    .from("purposes")
    .update({ name, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", state.user.id);

  if (error) throw error;
}

async function addTask({ title, purposeId, priority }) {
  const sortOrder = laneTasks(purposeId, priority).length + 1;

  const { error } = await supabase.from("tasks").insert({
    user_id: state.user.id,
    purpose_id: purposeId,
    title,
    priority: clampPriority(priority),
    sort_order: sortOrder,
    is_done: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    completed_at: null,
  });

  if (error) throw error;
}

async function deleteTask(taskId) {
  const { error } = await supabase.from("tasks").delete().eq("id", taskId).eq("user_id", state.user.id);
  if (error) throw error;
}

async function toggleTaskDone(taskId, done) {
  const now = new Date().toISOString();
  const { error } = await supabase
    .from("tasks")
    .update({
      is_done: done,
      completed_at: done ? now : null,
      updated_at: now,
    })
    .eq("id", taskId)
    .eq("user_id", state.user.id);

  if (error) throw error;
}

async function moveTask(taskId, targetPurposeId, targetPriority, beforeTaskId) {
  const task = findTask(taskId);
  if (!task) return;

  const sourceLaneKey = laneKey(task.purpose_id, task.priority);
  const targetLaneKey = laneKey(targetPurposeId, clampPriority(targetPriority));
  const nextPriority = clampPriority(targetPriority);
  const now = new Date().toISOString();

  const sourceLane = laneTasks(task.purpose_id, task.priority).filter((item) => item.id !== taskId);
  const targetLaneBase = sourceLaneKey === targetLaneKey ? sourceLane : laneTasks(targetPurposeId, nextPriority);
  const nextLane = [...targetLaneBase];
  const movingTask = { ...task, purpose_id: targetPurposeId, priority: nextPriority };

  if (beforeTaskId) {
    const index = nextLane.findIndex((item) => item.id === beforeTaskId);
    if (index >= 0) {
      nextLane.splice(index, 0, movingTask);
    } else {
      nextLane.push(movingTask);
    }
  } else {
    nextLane.push(movingTask);
  }

  const lanesToUpdate = [];

  if (sourceLaneKey === targetLaneKey) {
    lanesToUpdate.push({
      purposeId: targetPurposeId,
      priority: nextPriority,
      tasks: nextLane,
    });
  } else {
    lanesToUpdate.push({
      purposeId: task.purpose_id,
      priority: task.priority,
      tasks: sourceLane,
    });
    lanesToUpdate.push({
      purposeId: targetPurposeId,
      priority: nextPriority,
      tasks: nextLane,
    });
  }

  const updates = lanesToUpdate.flatMap((lane) =>
    lane.tasks.map((item, index) =>
      supabase.from("tasks").update({
        purpose_id: lane.purposeId,
        priority: lane.priority,
        sort_order: index + 1,
        updated_at: now,
      }).eq("id", item.id).eq("user_id", state.user.id)
    )
  );

  const results = await Promise.all(updates);
  const firstError = results.find((result) => result.error);
  if (firstError?.error) throw firstError.error;
}

function render() {
  renderFormOptions();
  renderAuthState();
  renderComposerState();
  renderConnectionPanel();
  renderDashboard();
  renderHeatmap();
  renderBoard();
  renderAllList();
}

function renderFormOptions() {
  elements.todoPurpose.innerHTML = state.purposes
    .map((purpose) => `<option value="${purpose.id}">${escapeHtml(purpose.name)}</option>`)
    .join("");

  if (state.purposes.length && !state.purposes.some((purpose) => purpose.id === elements.todoPurpose.value)) {
    elements.todoPurpose.value = state.purposes[0].id;
  }

  const currentFilter = state.purposes.some((purpose) => purpose.id === heatmapPurposeId) ? heatmapPurposeId : "all";
  elements.heatmapPurposeFilter.innerHTML = [
    `<option value="all">전체 목적</option>`,
    ...state.purposes.map((purpose) => `<option value="${purpose.id}">${escapeHtml(purpose.name)}</option>`),
  ].join("");
  elements.heatmapPurposeFilter.value = currentFilter;
}

function renderAuthState() {
  if (!state.user) {
    elements.authTitle.textContent = "로그인";
    elements.authStatus.textContent = state.loading
      ? "Supabase 세션을 확인하는 중입니다."
      : state.error || "로그인이 필요합니다.";
    setDisabled(elements.todoForm, true);
    setDisabled(elements.purposeForm, true);
    elements.authPanel.classList.remove("collapsed");
    elements.authToggleBtn.textContent = "−";
    return;
  }

  elements.authTitle.textContent = "로그인됨";
  elements.authStatus.textContent = state.loading
    ? "데이터를 불러오는 중입니다."
    : state.error || `${state.user.email}로 접속했습니다.`;
  setDisabled(elements.todoForm, false);
  setDisabled(elements.purposeForm, false);

  if (!state.loading && !elements.authPanel.classList.contains("collapsed")) {
    elements.authPanel.classList.add("collapsed");
    elements.authToggleBtn.textContent = "+";
  }
}

function renderConnectionPanel() {
  elements.supabaseUrl.textContent = SUPABASE_URL;

  if (state.loading) {
    elements.connectionSession.textContent = "연결 확인 중";
  } else if (state.user) {
    elements.connectionSession.textContent = "인증됨";
  } else {
    elements.connectionSession.textContent = "미로그인";
  }

  elements.connectionData.textContent = `${state.purposes.length} 목적 / ${state.tasks.length} 할일`;
  elements.connectionError.textContent = state.error || "없음";
}

function renderComposerState() {
  const enabled = Boolean(state.user && !state.loading);
  elements.signInBtn.disabled = state.loading;
  elements.signUpBtn.disabled = state.loading;
  elements.signOutBtn.disabled = state.loading || !state.user;
  elements.authEmail.disabled = state.loading;
  elements.authPassword.disabled = state.loading;
  elements.todoTitle.disabled = !enabled;
  elements.todoPurpose.disabled = !enabled;
  elements.todoPriority.disabled = !enabled;
  elements.purposeName.disabled = !enabled;
}

function renderDashboard() {
  const total = state.tasks.length;
  const done = state.tasks.filter((task) => task.is_done).length;
  const rate = total ? Math.round((done / total) * 100) : 0;
  const todayKey = toDateKey(new Date());
  const todayDone = state.tasks.filter((task) => task.is_done && toDateKey(task.completed_at) === todayKey).length;
  const todayTasks = state.tasks.filter((task) => toDateKey(task.created_at) === todayKey).length;
  const todayRate = todayTasks ? Math.round((todayDone / todayTasks) * 100) : 0;

  elements.overallRate.textContent = `${rate}%`;
  elements.overallCount.textContent = `${done} / ${total}`;
  elements.todayCount.textContent = String(todayDone);
  elements.todayRatio.textContent = `${todayRate}%`;
  elements.purposeCount.textContent = String(state.purposes.length);
}

function renderHeatmap() {
  const tasks = filteredTasksForHeatmap();
  const summary = buildDailySummary(tasks);

  elements.heatmapMeta.innerHTML = [
    `<span class="heatmap-pill">기간: 최근 365일</span>`,
    `<span class="heatmap-pill">누적 완료율: ${summary.currentRate}%</span>`,
    `<span class="heatmap-pill">완료 ${summary.completed} / 생성 ${summary.created}</span>`,
  ].join("");

  elements.heatmapLegend.innerHTML = [
    { level: 0 },
    { level: 1 },
    { level: 2 },
    { level: 3 },
    { level: 4 },
  ]
    .map((item) => `<span class="legend-cell" style="background:${HEATMAP_LEVELS[item.level]};"></span>`)
    .join("");

  const days = buildHeatmapDays(summary.dailyMap);
  elements.heatmapGrid.innerHTML = days
    .map(
      (day) => `
        <div
          class="heatmap-cell"
          data-level="${day.level}"
          title="${day.title}"
          aria-label="${day.title}"
        ></div>
      `
    )
    .join("");
}

function renderBoard() {
  if (!state.user) {
    elements.board.innerHTML = `<div class="empty-state">로그인하면 목적별 칸반 보드가 표시됩니다.</div>`;
    return;
  }

  if (!state.purposes.length) {
    elements.board.innerHTML = `<div class="empty-state">목적이 없습니다. 새 목적을 추가하세요.</div>`;
    return;
  }

  elements.board.innerHTML = state.purposes
    .map((purpose) => {
      const purposeTasks = tasksForPurpose(purpose.id);
      const total = purposeTasks.length;
      const done = purposeTasks.filter((task) => task.is_done).length;
      const rate = total ? Math.round((done / total) * 100) : 0;

      return `
        <section class="purpose-column" data-purpose-id="${purpose.id}">
          <header class="purpose-head">
            <div class="purpose-title-wrap">
              <div class="purpose-title-row">
                <input class="purpose-title-input" data-purpose-name="${purpose.id}" value="${escapeHtml(purpose.name)}" ${state.user ? "" : "disabled"} />
                <span class="purpose-badge">${rate}%</span>
              </div>
              <span class="stat-sub">${done} / ${total} 완료</span>
            </div>
            <div class="purpose-actions">
              <button type="button" class="purpose-action-btn" data-purpose-add="${purpose.id}">+ 카드</button>
            </div>
          </header>
          <div class="lanes">
            ${renderLane(purpose.id, 3)}
            ${renderLane(purpose.id, 2)}
            ${renderLane(purpose.id, 1)}
          </div>
        </section>
      `;
    })
    .join("");
}

function renderLane(purposeId, priority) {
  const tasks = laneTasks(purposeId, priority);
  const label = PRIORITY_LABELS[priority];

  return `
    <section class="lane" data-purpose-id="${purposeId}" data-priority="${priority}">
      <div class="lane-head">
        <span class="lane-title">${label}</span>
        <span class="lane-count">${tasks.length}</span>
      </div>
      <div class="lane-drop" data-purpose-id="${purposeId}" data-priority="${priority}">
        ${
          tasks.length
            ? tasks.map((task) => renderTaskCard(task)).join("")
            : `<div class="empty-state">이 우선순위에 아직 카드가 없습니다. 여기에 드롭하거나 추가하세요.</div>`
        }
      </div>
    </section>
  `;
}

function renderTaskCard(task) {
  const purpose = state.purposes.find((item) => item.id === task.purpose_id);
  const done = Boolean(task.is_done);
  const checked = done ? "checked" : "";

  return `
    <article class="task-card ${done ? "is-done" : ""}" draggable="true" data-task-id="${task.id}" data-purpose-id="${task.purpose_id}" data-priority="${task.priority}">
      <div class="task-main">
        <label class="check-wrap">
          <input type="checkbox" class="task-check" ${checked} />
          <span class="check-box"></span>
        </label>
        <div class="task-content">
          <h3 class="task-title">${escapeHtml(task.title)}</h3>
          <p class="task-meta">${escapeHtml(
            `목적: ${purpose ? purpose.name : "미정"} · 우선순위: ${PRIORITY_LABELS[task.priority]} · 생성: ${formatDate(task.created_at)}${task.completed_at ? ` · 완료: ${formatDate(task.completed_at)}` : " · 미완료"}`
          )}</p>
        </div>
      </div>

      <div class="task-actions">
        <label class="mini-select">
          <span class="sr-only">우선순위 변경</span>
          <select class="task-priority">
            <option value="3" ${task.priority === 3 ? "selected" : ""}>높음</option>
            <option value="2" ${task.priority === 2 ? "selected" : ""}>보통</option>
            <option value="1" ${task.priority === 1 ? "selected" : ""}>낮음</option>
          </select>
        </label>
        <button type="button" class="icon-btn task-delete">삭제</button>
      </div>
    </article>
  `;
}

function renderAllList() {
  if (!state.user) {
    elements.allList.innerHTML = `<div class="empty-state">로그인 후 전체 리스트를 확인할 수 있습니다.</div>`;
    return;
  }

  const tasks = [...state.tasks].sort(sortTasksForDisplay);
  if (!tasks.length) {
    elements.allList.innerHTML = `<div class="empty-state">아직 카드가 없습니다. 위에서 첫 할일을 추가해보세요.</div>`;
    return;
  }

  elements.allList.innerHTML = tasks
    .map((task) => {
      const purpose = state.purposes.find((item) => item.id === task.purpose_id);
      return `
        <article class="list-row ${task.is_done ? "is-done" : ""}" data-task-id="${task.id}" data-priority="${task.priority}">
          <div>
            <h3 class="list-title">${escapeHtml(task.title)}</h3>
            <div class="list-meta">${escapeHtml(purpose ? purpose.name : "미정")} · ${PRIORITY_LABELS[task.priority]} · ${
              task.is_done ? "완료" : "진행중"
            }</div>
          </div>
          <div class="list-meta">
            생성 ${formatDate(task.created_at)}${task.completed_at ? ` · 완료 ${formatDate(task.completed_at)}` : ""}
          </div>
          <div class="list-actions">
            <button type="button" class="icon-btn" data-list-toggle="${task.id}">${task.is_done ? "미완료" : "완료"}</button>
            <button type="button" class="icon-btn" data-list-delete="${task.id}">삭제</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function filteredTasksForHeatmap() {
  if (heatmapPurposeId === "all") return state.tasks;
  return state.tasks.filter((task) => task.purpose_id === heatmapPurposeId);
}

function buildDailySummary(tasks) {
  const start = startOfDay(addDays(new Date(), -364));
  const end = startOfDay(new Date());
  const createdMap = new Map();
  const completedMap = new Map();

  tasks.forEach((task) => {
    const createdKey = toDateKey(task.created_at);
    createdMap.set(createdKey, (createdMap.get(createdKey) || 0) + 1);

    if (task.is_done && task.completed_at) {
      const completedKey = toDateKey(task.completed_at);
      completedMap.set(completedKey, (completedMap.get(completedKey) || 0) + 1);
    }
  });

  let cumulativeCreated = 0;
  let cumulativeCompleted = 0;
  const dailyMap = new Map();

  for (let cursor = start; cursor <= end; cursor = addDays(cursor, 1)) {
    const key = toDateKey(cursor);
    cumulativeCreated += createdMap.get(key) || 0;
    cumulativeCompleted += completedMap.get(key) || 0;
    const ratio = cumulativeCreated ? cumulativeCompleted / cumulativeCreated : 0;
    dailyMap.set(key, {
      key,
      ratio,
      created: createdMap.get(key) || 0,
      completed: completedMap.get(key) || 0,
    });
  }

  return {
    dailyMap,
    created: cumulativeCreated,
    completed: cumulativeCompleted,
    currentRate: cumulativeCreated ? Math.round((cumulativeCompleted / cumulativeCreated) * 100) : 0,
  };
}

function buildHeatmapDays(dailyMap) {
  const start = startOfDay(addDays(new Date(), -364));
  const days = [];

  for (let cursor = start; cursor <= startOfDay(new Date()); cursor = addDays(cursor, 1)) {
    const key = toDateKey(cursor);
    const stats = dailyMap.get(key) || {
      ratio: 0,
      created: 0,
      completed: 0,
    };
    const level = ratioToLevel(stats.ratio);
    const title = `${formatLongDate(cursor)}\n생성 ${stats.created} / 완료 ${stats.completed}\n누적 완료율 ${Math.round(stats.ratio * 100)}%`;
    days.push({ key, level, title });
  }

  return days;
}

function laneTasks(purposeId, priority) {
  return state.tasks
    .filter((task) => task.purpose_id === purposeId && task.priority === priority)
    .sort((a, b) => a.sort_order - b.sort_order || new Date(a.created_at) - new Date(b.created_at));
}

function tasksForPurpose(purposeId) {
  return state.tasks.filter((task) => task.purpose_id === purposeId);
}

function sortTasksForDisplay(a, b) {
  if (listSortBy === "priority") {
    return b.priority - a.priority || new Date(a.created_at) - new Date(b.created_at);
  }

  if (listSortBy === "created") {
    return new Date(b.created_at) - new Date(a.created_at);
  }

  const purposeA = state.purposes.findIndex((purpose) => purpose.id === a.purpose_id);
  const purposeB = state.purposes.findIndex((purpose) => purpose.id === b.purpose_id);
  return purposeA - purposeB || b.priority - a.priority || a.sort_order - b.sort_order || new Date(a.created_at) - new Date(b.created_at);
}

function findTask(taskId) {
  return state.tasks.find((task) => task.id === taskId);
}

function clampPriority(priority) {
  const value = Number(priority);
  if (value >= 3) return 3;
  if (value <= 1) return 1;
  return 2;
}

function laneKey(purposeId, priority) {
  return `${purposeId}:${priority}`;
}

function ratioToLevel(ratio) {
  if (ratio <= 0) return 0;
  if (ratio < 0.25) return 1;
  if (ratio < 0.5) return 2;
  if (ratio < 0.75) return 3;
  return 4;
}

function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function startOfDay(date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function toDateKey(value) {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("ko-KR", {
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function formatLongDate(value) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(date);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function setDisabled(form, disabled) {
  form.querySelectorAll("input, select, button").forEach((element) => {
    if (element.closest(".auth-actions")) return;
    element.disabled = disabled;
  });
}
