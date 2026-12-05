// Study Routine Dashboard - Interactive State, Tabs, Modals & Study Timer

const STORAGE_KEY = "study_routine_dashboard_v1";

const DEFAULT_STATE = {
  weeklyGoalPercent: 75,
  streakDays: 5,
  subjects: [
    { id: 1, name: "Mathematics", progress: 85, color: "#7c3aed" },
    { id: 2, name: "Computer Science", progress: 45, color: "#2563eb" },
    { id: 3, name: "Physics", progress: 30, color: "#ec4899" },
    { id: 4, name: "Vb", progress: 0, color: "#f59e0b" },
  ],
  sessions: [
    {
      id: 1,
      subject: "Calculus",
      topic: "Derivatives Practice",
      duration: 90,
      color: "#7c3aed",
      when: "Today",
    },
    {
      id: 2,
      subject: "Data Structures",
      topic: "Binary Trees",
      duration: 120,
      color: "#2563eb",
      when: "Yesterday",
    },
  ],
  goals: [
    { id: 1, title: "Finish Calculus Derivatives Problem Set", targetDate: "2026-12-10", done: false },
    { id: 2, title: "Implement Binary Tree Traversals in Code", targetDate: "2026-12-12", done: false },
  ],
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed.subjects || !parsed.sessions || !parsed.goals) {
      return structuredClone(DEFAULT_STATE);
    }
    return parsed;
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ---------- Rendering ----------

function renderDashboard() {
  const activeGoalsCount = state.goals.filter((g) => !g.done).length;
  const totalMinutes = state.sessions.reduce((sum, s) => sum + Number(s.duration || 0), 0);
  const completedHours = (totalMinutes / 60).toFixed(1).replace(/\.0$/, "");
  const goalPct = Math.min(100, Math.round(state.weeklyGoalPercent));

  document.getElementById("weeklyGoalPercent").textContent = `${goalPct}%`;
  document.getElementById("weeklyGoalBar").style.width = `${goalPct}%`;
  document.getElementById("weeklyGoalHours").textContent = `${completedHours} / 10 hrs logged`;

  document.getElementById("statSubjects").textContent = String(state.subjects.length);
  document.getElementById("statSessions").textContent = String(state.sessions.length);
  document.getElementById("statGoals").textContent = String(activeGoalsCount);
  document.getElementById("statStreak").textContent = `${state.streakDays} days`;

  renderSessionsLists();
  renderSubjectsLists();
  renderGoalsList();
  populateSubjectDropdowns();
}

function renderSessionsLists() {
  const renderItems = (list) =>
    list
      .map(
        (s) => `
      <div class="session-item">
        <div class="session-left">
          <span class="session-dot" style="background:${s.color || "#7c3aed"};"></span>
          <div>
            <div class="session-title">${escapeHtml(s.subject)} - ${escapeHtml(s.topic)}</div>
            <div class="session-meta">${escapeHtml(s.when || "Today")}</div>
          </div>
        </div>
        <span class="duration-pill">${s.duration} min</span>
      </div>`
      )
      .join("");

  document.getElementById("overviewSessionsList").innerHTML = renderItems(state.sessions.slice(0, 4));
  document.getElementById("fullSessionsList").innerHTML = renderItems(state.sessions);
}

function renderSubjectsLists() {
  document.getElementById("overviewProgressList").innerHTML = state.subjects
    .map(
      (subj) => `
      <div class="progress-row">
        <div class="progress-row-head">
          <span class="progress-name">${escapeHtml(subj.name)}</span>
          <span class="progress-pct">${subj.progress}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${subj.progress}%;background:${subj.color};"></div>
        </div>
      </div>`
    )
    .join("");

  document.getElementById("fullSubjectsGrid").innerHTML = state.subjects
    .map(
      (subj) => `
      <div class="subject-card">
        <div class="progress-row-head">
          <span class="progress-name">${escapeHtml(subj.name)}</span>
          <span class="progress-pct">${subj.progress}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${subj.progress}%;background:${subj.color};"></div>
        </div>
        <input type="range" class="subject-slider" min="0" max="100" value="${subj.progress}" data-subject-id="${subj.id}" aria-label="Adjust ${escapeHtml(subj.name)} progress" />
      </div>`
    )
    .join("");

  document.querySelectorAll(".subject-slider").forEach((slider) => {
    slider.addEventListener("input", (e) => {
      const id = Number(e.target.dataset.subjectId);
      const target = state.subjects.find((s) => s.id === id);
      if (target) {
        target.progress = Number(e.target.value);
        saveState();
        renderDashboard();
      }
    });
  });
}

function renderGoalsList() {
  const container = document.getElementById("fullGoalsList");
  if (!state.goals.length) {
    container.innerHTML = `<p class="panel-sub">No goals set yet. Click "Set Goal" to add one.</p>`;
    return;
  }

  container.innerHTML = state.goals
    .map(
      (g) => `
      <div class="goal-item">
        <div class="goal-left">
          <input type="checkbox" data-goal-id="${g.id}" ${g.done ? "checked" : ""} />
          <div>
            <div class="session-title ${g.done ? "goal-done" : ""}">${escapeHtml(g.title)}</div>
            <div class="session-meta">Target: ${escapeHtml(g.targetDate)}</div>
          </div>
        </div>
        <span class="duration-pill" style="background:${g.done ? "#d1fae5" : "#fce7f3"};color:${g.done ? "#047857" : "#be185d"};">
          ${g.done ? "Completed" : "Active"}
        </span>
      </div>`
    )
    .join("");

  container.querySelectorAll('input[type="checkbox"]').forEach((box) => {
    box.addEventListener("change", (e) => {
      const id = Number(e.target.dataset.goalId);
      const goal = state.goals.find((g) => g.id === id);
      if (goal) {
        goal.done = e.target.checked;
        saveState();
        renderDashboard();
      }
    });
  });
}

function populateSubjectDropdowns() {
  const optionsHtml = state.subjects
    .map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`)
    .join("");
  document.getElementById("sessionSubjectSelect").innerHTML = optionsHtml;
  document.getElementById("timerSubjectSelect").innerHTML = optionsHtml;
}

// ---------- Tabs ----------

function switchTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `tab-${tabName}`);
  });
}

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

document.querySelectorAll("[data-jump-tab]").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.jumpTab));
});

// ---------- Modals ----------

function closeAllModals() {
  document.querySelectorAll(".modal-backdrop").forEach((m) => {
    m.classList.remove("open");
    m.setAttribute("aria-hidden", "true");
  });
}

document.querySelectorAll("[data-open-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const modal = document.getElementById(btn.dataset.openModal);
    modal?.classList.add("open");
    modal?.setAttribute("aria-hidden", "false");
  });
});

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", closeAllModals);
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeAllModals();
  });
});

document.getElementById("addSubjectForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("subjectNameInput").value.trim();
  const progress = Math.max(0, Math.min(100, Number(document.getElementById("subjectProgressInput").value || 0)));
  const color = document.getElementById("subjectColorInput").value;
  if (!name) return;

  state.subjects.push({ id: Date.now(), name, progress, color });
  saveState();
  renderDashboard();
  e.target.reset();
  closeAllModals();
});

document.getElementById("addSessionForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const subjectName = document.getElementById("sessionSubjectSelect").value;
  const topic = document.getElementById("sessionTopicInput").value.trim();
  const duration = Math.max(5, Number(document.getElementById("sessionDurationInput").value || 30));
  if (!topic) return;

  const matched = state.subjects.find((s) => s.name === subjectName);
  state.sessions.unshift({
    id: Date.now(),
    subject: subjectName,
    topic,
    duration,
    color: matched?.color || "#7c3aed",
    when: "Just now",
  });
  state.weeklyGoalPercent = Math.min(100, state.weeklyGoalPercent + Math.round(duration / 12));
  saveState();
  renderDashboard();
  e.target.reset();
  closeAllModals();
});

document.getElementById("addGoalForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("goalTitleInput").value.trim();
  const targetDate = document.getElementById("goalTargetInput").value;
  if (!title || !targetDate) return;

  state.goals.unshift({ id: Date.now(), title, targetDate, done: false });
  saveState();
  renderDashboard();
  e.target.reset();
  closeAllModals();
});

// ---------- Study Timer ----------

let baseSeconds = 25 * 60;
let remainingSeconds = baseSeconds;
let timerHandle = null;

function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function updateTimerDisplay() {
  document.getElementById("timerDisplay").textContent = formatTime(remainingSeconds);
}

document.querySelectorAll(".preset-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    clearInterval(timerHandle);
    timerHandle = null;
    document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    baseSeconds = Number(btn.dataset.minutes) * 60;
    remainingSeconds = baseSeconds;
    updateTimerDisplay();
  });
});

document.getElementById("timerStartBtn").addEventListener("click", () => {
  if (timerHandle) return;
  timerHandle = setInterval(() => {
    if (remainingSeconds > 0) {
      remainingSeconds -= 1;
      updateTimerDisplay();
    } else {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }, 1000);
});

document.getElementById("timerPauseBtn").addEventListener("click", () => {
  clearInterval(timerHandle);
  timerHandle = null;
});

document.getElementById("timerResetBtn").addEventListener("click", () => {
  clearInterval(timerHandle);
  timerHandle = null;
  remainingSeconds = baseSeconds;
  updateTimerDisplay();
});

document.getElementById("timerLogBtn").addEventListener("click", () => {
  const elapsedMinutes = Math.max(1, Math.round((baseSeconds - remainingSeconds) / 60) || Math.round(baseSeconds / 60));
  const subjectName = document.getElementById("timerSubjectSelect").value || "Study";
  const topic = document.getElementById("timerTopicInput").value.trim() || "Focus Timer Session";
  const matched = state.subjects.find((s) => s.name === subjectName);

  state.sessions.unshift({
    id: Date.now(),
    subject: subjectName,
    topic,
    duration: elapsedMinutes,
    color: matched?.color || "#7c3aed",
    when: "Just now",
  });
  state.weeklyGoalPercent = Math.min(100, state.weeklyGoalPercent + Math.max(2, Math.round(elapsedMinutes / 10)));
  saveState();
  renderDashboard();
  document.getElementById("timerTopicInput").value = "";
  switchTab("overview");
});

// Initialize
document.getElementById("goalTargetInput").valueAsDate = new Date();
renderDashboard();
updateTimerDisplay();
