// Gym Sister — Main app logic
import { GOALS, getExercise, getPlan, getDayOfWeek, dateKey } from './data.js';
import * as DB from './db.js';

// ---- State ----
const state = {
  tab: 'today',
  goalId: 'all',
  sessions: [],
  todayDone: null,
  active: null,
  timer: null,
  toast: null,
};

const $ = (s) => document.querySelector(s);
const root = () => document.getElementById('app');

// ---- Init ----
async function init() {
  state.goalId = await DB.getSetting('goalId', 'all');
  state.sessions = await DB.getAllSessions();
  state.todayDone = await DB.getSessionByDate(dateKey());
  render();
}

// ---- Helpers ----
function todayPlan() {
  return getPlan(state.goalId).days[getDayOfWeek() - 1];
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function showToast(msg) {
  state.toast = msg;
  render();
  setTimeout(() => {
    if (state.toast === msg) { state.toast = null; render(); }
  }, 2200);
}

function escHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// ---- Actions ----
async function setGoal(goalId) {
  state.goalId = goalId;
  await DB.setSetting('goalId', goalId);
  render();
}

function startWorkout() {
  const plan = todayPlan();
  if (plan.rest) return;
  state.active = {
    date: dateKey(),
    dayName: plan.name,
    exercises: plan.exercises.map(id => ({ id, done: false })),
    startedAt: new Date().toISOString(),
  };
  state.tab = 'workout';
  render();
}

function toggleExercise(idx) {
  if (!state.active) return;
  const ex = state.active.exercises[idx];
  if (!ex) return;
  ex.done = !ex.done;
  if (ex.done) {
    const meta = getExercise(ex.id);
    if (meta && meta.rest > 0) startTimer(meta.rest);
  }
  render();
}

function startTimer(seconds) {
  stopTimer();
  state.timer = { remaining: seconds, handle: null };
  state.timer.handle = setInterval(() => {
    if (!state.timer) return;
    state.timer.remaining--;
    if (state.timer.remaining <= 0) {
      clearInterval(state.timer.handle);
      state.timer = null;
    }
    render();
  }, 1000);
}

function stopTimer() {
  if (state.timer && state.timer.handle) clearInterval(state.timer.handle);
  state.timer = null;
}

async function finishWorkout() {
  if (!state.active) return;
  const done = state.active.exercises.filter(e => e.done);
  if (done.length === 0 && !confirm('No exercises done. Discard this workout?')) return;
  if (done.length > 0) {
    const session = {
      id: state.active.date,
      date: state.active.date,
      dayName: state.active.dayName,
      goalId: state.goalId,
      startedAt: state.active.startedAt,
      finishedAt: new Date().toISOString(),
      exercises: done.map(e => {
        const m = getExercise(e.id);
        return { id: e.id, name: m ? m.name : e.id };
      }),
    };
    await DB.saveSession(session);
    state.sessions = await DB.getAllSessions();
    state.todayDone = session;
    stopTimer();
    state.active = null;
    state.tab = 'today';
    showToast('Workout saved ✓');
    return;
  }
  stopTimer();
  state.active = null;
  state.tab = 'today';
  render();
}

function cancelWorkout() {
  if (state.active && !confirm('Discard current workout?')) return;
  stopTimer();
  state.active = null;
  state.tab = 'today';
  render();
}

async function exportBackup() {
  const data = await DB.exportData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gym-backup-${dateKey()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Backup exported ✓');
}

function pickBackupFile() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json,.json';
  input.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const res = await DB.importData(data);
      state.goalId = await DB.getSetting('goalId', 'all');
      state.sessions = await DB.getAllSessions();
      state.todayDone = await DB.getSessionByDate(dateKey());
      showToast(`Imported ${res.imported} sessions ✓`);
    } catch (err) {
      alert('Import failed: ' + err.message);
    }
  };
  input.click();
}

async function clearAll() {
  if (!confirm('Delete ALL data? This cannot be undone.')) return;
  await DB.deleteAllData();
  state.sessions = [];
  state.todayDone = null;
  state.goalId = 'all';
  showToast('All data cleared');
}

function switchTab(tab) {
  state.tab = tab;
  render();
}

// ---- Views ----
function viewToday() {
  const dayNames = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const dayName = dayNames[getDayOfWeek() - 1];
  const plan = todayPlan();
  const streak = DB.computeStreak(state.sessions);
  const goalObj = GOALS.find(g => g.id === state.goalId);

  let inner = '';
  if (state.todayDone) {
    const count = state.todayDone.exercises.length;
    inner = `
      <div class="card done-card">
        <div class="done-icon">✓</div>
        <h2>Done today</h2>
        <p class="muted">${escHtml(state.todayDone.dayName)}</p>
        <p class="big-num">${count} <span class="muted">exercises completed</span></p>
      </div>`;
  } else if (plan.rest) {
    inner = `
      <div class="card rest-card">
        <div class="done-icon">🌙</div>
        <h2>Rest day</h2>
        <p class="muted">Recovery is part of the program.</p>
      </div>`;
  } else {
    const exs = plan.exercises.map(id => {
      const m = getExercise(id);
      return m ? `
        <li>
          <span class="ex-name">${escHtml(m.name)}</span>
          <span class="ex-meta">${m.sets} × ${escHtml(m.reps)}</span>
        </li>` : '';
    }).join('');
    inner = `
      <div class="card">
        <h2>${escHtml(plan.name)}</h2>
        <p class="muted">${plan.exercises.length} exercises · today</p>
        <ul class="ex-list">${exs}</ul>
      </div>
      <button class="btn-primary big" data-action="start">Start Workout</button>`;
  }

  return `
    <header class="topbar">
      <div>
        <p class="muted small">${dayName}</p>
        <h1>Today</h1>
      </div>
      ${streak > 0 ? `<div class="streak"><span class="streak-num">${streak}</span><span class="streak-label">day streak</span></div>` : ''}
    </header>
    <p class="muted small goal-line">Goal: ${escHtml(goalObj ? goalObj.name : '—')}</p>
    ${inner}`;
}

function viewWorkout() {
  if (!state.active) return '<div class="card"><p class="muted">No active workout.</p></div>';
  const total = state.active.exercises.length;
  const done = state.active.exercises.filter(e => e.done).length;
  const items = state.active.exercises.map((ex, idx) => {
    const m = getExercise(ex.id);
    if (!m) return '';
    return `
      <li class="wk-item ${ex.done ? 'done' : ''}">
        <button class="check ${ex.done ? 'on' : ''}" data-action="toggle" data-idx="${idx}" aria-label="Toggle ${escHtml(m.name)}">
          ${ex.done ? '✓' : ''}
        </button>
        <div class="wk-body">
          <div class="wk-name">${escHtml(m.name)}</div>
          <div class="wk-meta">${m.sets} × ${escHtml(m.reps)}${m.rest ? ` · rest ${m.rest}s` : ''}</div>
          ${m.note ? `<div class="wk-note">${escHtml(m.note)}</div>` : ''}
        </div>
      </li>`;
  }).join('');

  const timerBar = state.timer ? `
    <div class="timer-bar">
      <span class="timer-label">Rest</span>
      <span class="timer-time">${fmtTime(state.timer.remaining)}</span>
      <button class="btn-ghost small" data-action="skip-timer">Skip</button>
    </div>` : '';

  return `
    <header class="topbar">
      <div>
        <p class="muted small">${escHtml(state.active.dayName)}</p>
        <h1>Workout</h1>
      </div>
      <div class="progress"><span class="big-num">${done}</span><span class="muted">/${total}</span></div>
    </header>
    ${timerBar}
    <ul class="wk-list">${items}</ul>
    <div class="wk-actions">
      <button class="btn-ghost" data-action="cancel">Cancel</button>
      <button class="btn-primary" data-action="finish">Finish</button>
    </div>`;
}

function viewHistory() {
  if (!state.sessions.length) {
    return `
      <header class="topbar"><h1>History</h1></header>
      <div class="card empty">
        <p class="muted">No workouts yet.</p>
        <p class="muted small">Complete today's plan to see it here.</p>
      </div>`;
  }
  const rows = state.sessions.map(s => `
    <li class="hist-item">
      <div>
        <div class="hist-date">${escHtml(s.date)}</div>
        <div class="hist-name">${escHtml(s.dayName || 'Workout')}</div>
      </div>
      <div class="hist-count">${s.exercises ? s.exercises.length : 0}<span class="muted"> ex</span></div>
    </li>`).join('');
  return `
    <header class="topbar"><h1>History</h1></header>
    <ul class="hist-list">${rows}</ul>`;
}

function viewSettings() {
  const goalCards = GOALS.map(g => `
    <button class="goal-card ${g.id === state.goalId ? 'selected' : ''}" data-action="set-goal" data-goal="${g.id}">
      <span class="goal-name">${escHtml(g.name)}</span>
      ${g.id === state.goalId ? '<span class="goal-check">✓</span>' : ''}
    </button>`).join('');

  return `
    <header class="topbar"><h1>Settings</h1></header>

    <div class="card">
      <h3>Workout Goal</h3>
      <p class="muted small">Switches the weekly plan.</p>
      <div class="goal-list">${goalCards}</div>
    </div>

    <div class="card">
      <h3>Backup</h3>
      <p class="muted small">Save or restore your workout history.</p>
      <div class="btn-row">
        <button class="btn-secondary" data-action="export">Export</button>
        <button class="btn-secondary" data-action="import">Import</button>
      </div>
    </div>

    <div class="card">
      <h3>Danger Zone</h3>
      <p class="muted small">Delete everything on this device.</p>
      <button class="btn-danger" data-action="clear">Clear all data</button>
    </div>

    <p class="muted small center">Gym Sister v1.0 · offline ready</p>`;
}

function viewTabBar() {
  if (state.tab === 'workout') return '';
  const tabs = [
    { id: 'today',    label: 'Today',    icon: '🏠' },
    { id: 'history',  label: 'History',  icon: '📅' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];
  return `<nav class="tabbar">${tabs.map(t => `
    <button class="tab ${t.id === state.tab ? 'active' : ''}" data-action="tab" data-tab="${t.id}">
      <span class="tab-icon">${t.icon}</span>
      <span class="tab-label">${t.label}</span>
    </button>`).join('')}</nav>`;
}

// ---- Main render ----
function render() {
  const el = root();
  if (!el) return;
  let body = '';
  if (state.tab === 'today')         body = viewToday();
  else if (state.tab === 'workout')  body = viewWorkout();
  else if (state.tab === 'history')  body = viewHistory();
  else if (state.tab === 'settings') body = viewSettings();
  el.innerHTML = `<div class="screen">${body}</div>${viewTabBar()}` +
    (state.toast ? `<div class="toast">${escHtml(state.toast)}</div>` : '');
}

// ---- Event delegation ----
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'tab')        switchTab(btn.dataset.tab);
  else if (action === 'start')  startWorkout();
  else if (action === 'toggle') toggleExercise(+btn.dataset.idx);
  else if (action === 'finish') finishWorkout();
  else if (action === 'cancel') cancelWorkout();
  else if (action === 'set-goal') setGoal(btn.dataset.goal);
  else if (action === 'export') exportBackup();
  else if (action === 'import') pickBackupFile();
  else if (action === 'clear')  clearAll();
  else if (action === 'skip-timer') { stopTimer(); render(); }
});

// ---- Boot ----
init().catch((err) => {
  console.error(err);
  const el = root();
  if (el) el.innerHTML = `<div class="card"><h2>Error</h2><p class="muted">${escHtml(err.message)}</p></div>`;
});
