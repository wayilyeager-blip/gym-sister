// Peak — Main app logic (v3)
import { CATEGORIES, EXERCISES, GOALS, getExercise, getPlan, getDayOfWeek, dateKey } from './data.js';
import * as DB from './db.js';

const state = {
  tab: 'today',
  goalId: 'all',
  sessions: [],
  weights: [],
  todayDone: null,
  active: null,
  timer: null,
  toast: null,
  libraryFilter: 'all',
  detailId: null,
  exerciseInfo: {},
};

const root = () => document.getElementById('app');

async function init() {
  state.goalId = await DB.getSetting('goalId', 'all');
  state.sessions = await DB.getAllSessions();
  state.weights = await DB.getWeights();
  state.todayDone = await DB.getSessionByDate(dateKey());
  try {
    const mod = await import('./exercise-info.js');
    state.exerciseInfo = mod.EXERCISE_INFO || {};
  } catch (_) {
    state.exerciseInfo = {};
  }
  render();
}

function todayPlan() {
  return getPlan(state.goalId).days[getDayOfWeek() - 1];
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function escHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function showToast(msg) {
  state.toast = msg;
  render();
  setTimeout(() => {
    if (state.toast === msg) { state.toast = null; render(); }
  }, 2200);
}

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
    showToast('Workout saved');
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

function switchTab(tab) {
  state.tab = tab;
  if (tab !== 'library') state.detailId = null;
  render();
}

function setLibraryFilter(cat) {
  state.libraryFilter = cat;
  render();
}

function openExercise(id) {
  state.detailId = id;
  render();
}

function closeExercise() {
  state.detailId = null;
  render();
}

async function logWeight() {
  const input = document.getElementById('weightInput');
  if (!input) return;
  const val = parseFloat(input.value);
  if (!val || val < 20 || val > 350) {
    showToast('Enter a valid weight (20-350 kg)');
    return;
  }
  await DB.saveWeight({ date: dateKey(), kg: Math.round(val * 10) / 10 });
  state.weights = await DB.getWeights();
  showToast('Weight logged');
}

async function removeWeight(date) {
  await DB.deleteWeight(date);
  state.weights = await DB.getWeights();
  showToast('Removed');
}

async function exportBackup() {
  const data = await DB.exportData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `peak-backup-${dateKey()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Backup exported');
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
      state.weights = await DB.getWeights();
      state.todayDone = await DB.getSessionByDate(dateKey());
      showToast(`Imported ${res.imported} sessions`);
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
  state.weights = [];
  state.todayDone = null;
  state.goalId = 'all';
  showToast('All data cleared');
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
        <div class="done-title">Workout complete</div>
        <p class="muted">${escHtml(state.todayDone.dayName)}</p>
        <p class="big-num">${count} <span class="muted">exercises</span></p>
      </div>`;
  } else if (plan.rest) {
    inner = `
      <div class="card rest-card">
        <div class="done-icon">☾</div>
        <div class="done-title">Rest day</div>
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
        <h2 class="serif">${escHtml(plan.name)}</h2>
        <p class="muted small">${plan.exercises.length} exercises · today</p>
        <ul class="ex-list">${exs}</ul>
      </div>
      <button class="btn-primary big" data-action="start">Start Workout</button>`;
  }

  return `
    <header class="topbar">
      <div>
        <p class="muted small upper">${dayName} · ${escHtml(goalObj ? goalObj.name : '')}</p>
        <h1 class="serif">Today</h1>
      </div>
      ${streak > 0 ? `<div class="streak-badge"><span class="streak-num serif">${streak}</span><span class="streak-lbl">day streak</span></div>` : ''}
    </header>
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
      <span class="timer-time serif">${fmtTime(state.timer.remaining)}</span>
      <button class="btn-ghost small" data-action="skip-timer">Skip</button>
    </div>` : '';

  return `
    <header class="topbar">
      <div>
        <p class="muted small upper">${escHtml(state.active.dayName)}</p>
        <h1 class="serif">Workout</h1>
      </div>
      <div class="progress"><span class="big-num serif">${done}</span><span class="muted">/${total}</span></div>
    </header>
    ${timerBar}
    <ul class="wk-list">${items}</ul>
    <div class="wk-actions">
      <button class="btn-ghost" data-action="cancel">Cancel</button>
      <button class="btn-primary" data-action="finish">Finish</button>
    </div>`;
}

function weekCount() {
  const now = new Date();
  const cutoff = new Date(now.getTime() - 6 * 86400000);
  const cutoffKey = dateKey(cutoff);
  return state.sessions.filter(s => s.date >= cutoffKey).length;
}

function weightChartSvg() {
  const list = state.weights.slice(-14);
  if (list.length < 2) return '';
  const w = 280, h = 80, pad = 8;
  const kgs = list.map(x => x.kg);
  const min = Math.min(...kgs), max = Math.max(...kgs);
  const range = (max - min) || 1;
  const pts = list.map((x, i) => {
    const px = pad + (i / (list.length - 1)) * (w - pad * 2);
    const py = h - pad - ((x.kg - min) / range) * (h - pad * 2);
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  }).join(' ');
  return `<svg class="weight-chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <polyline fill="none" stroke="#d4af6a" stroke-width="2" points="${pts}"/>
  </svg>`;
}

function viewProgress() {
  const streak = DB.computeStreak(state.sessions);
  const total = state.sessions.length;
  const week = weekCount();
  const latest = state.weights.length ? state.weights[state.weights.length - 1] : null;
  const wRows = state.weights.slice(-5).reverse().map(w => `
    <li class="weight-row">
      <span class="muted small">${escHtml(w.date)}</span>
      <span class="weight-val serif">${w.kg} <span class="muted">kg</span></span>
      <button class="btn-ghost small" data-action="del-weight" data-date="${escHtml(w.date)}">×</button>
    </li>`).join('');

  const recent = state.sessions.slice(0, 5).map(s => `
    <li class="hist-item">
      <div>
        <div class="hist-date">${escHtml(s.date)}</div>
        <div class="hist-name">${escHtml(s.dayName || 'Workout')}</div>
      </div>
      <div class="hist-count serif">${s.exercises ? s.exercises.length : 0}<span class="muted"> ex</span></div>
    </li>`).join('');

  return `
    <header class="topbar">
      <div>
        <p class="muted small upper">Overview</p>
        <h1 class="serif">Progress</h1>
      </div>
    </header>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-val serif">${total}</div>
        <div class="stat-lbl">Total</div>
      </div>
      <div class="stat-card">
        <div class="stat-val serif">${streak}</div>
        <div class="stat-lbl">Streak</div>
      </div>
      <div class="stat-card">
        <div class="stat-val serif">${week}</div>
        <div class="stat-lbl">This week</div>
      </div>
    </div>

    <div class="card">
      <h3>Weight</h3>
      <div class="weight-box">
        <input id="weightInput" class="input" type="number" step="0.1" min="20" max="350" placeholder="e.g. 62.5" inputmode="decimal">
        <button class="btn-primary" data-action="log-weight">Log</button>
      </div>
      ${latest ? `<p class="muted small">Latest: <strong class="gold-text">${latest.kg} kg</strong> · ${escHtml(latest.date)}</p>` : '<p class="muted small">No weight logged yet.</p>'}
      ${weightChartSvg()}
      ${wRows ? `<ul class="weight-list">${wRows}</ul>` : ''}
    </div>

    <div class="card">
      <h3>Recent Workouts</h3>
      ${recent ? `<ul class="hist-list">${recent}</ul>` : '<p class="muted small">No workouts yet.</p>'}
    </div>`;
}

function viewLibrary() {
  const cats = [{ id: 'all', name: 'All' }, ...CATEGORIES];
  const chips = cats.map(c => `
    <button class="chip ${state.libraryFilter === c.id ? 'active' : ''}" data-action="lib-filter" data-cat="${c.id}">${escHtml(c.name)}</button>`).join('');

  const list = state.libraryFilter === 'all'
    ? EXERCISES
    : EXERCISES.filter(e => e.category === state.libraryFilter);

  const cards = list.map(e => {
    const catName = (CATEGORIES.find(c => c.id === e.category) || {}).name || e.category;
    const info = state.exerciseInfo[e.id];
    return `
      <button class="lib-card" data-action="open-ex" data-id="${e.id}">
        <div class="lib-card-top">
          <span class="lib-cat">${escHtml(catName)}</span>
          ${info ? '<span class="lib-dot"></span>' : ''}
        </div>
        <div class="lib-name">${escHtml(e.name)}</div>
        <div class="lib-meta">${e.sets} × ${escHtml(e.reps)}${e.equipment && e.equipment !== 'none' ? ` · ${escHtml(e.equipment)}` : ''}</div>
      </button>`;
  }).join('');

  return `
    <header class="topbar">
      <div>
        <p class="muted small upper">${EXERCISES.length} exercises</p>
        <h1 class="serif">Library</h1>
      </div>
    </header>
    <div class="lib-filters">${chips}</div>
    <div class="lib-grid">${cards}</div>`;
}

function viewExerciseDetail() {
  const e = getExercise(state.detailId);
  if (!e) return '';
  const info = state.exerciseInfo[e.id];
  const catName = (CATEGORIES.find(c => c.id === e.category) || {}).name || e.category;
  const equip = e.equipment === 'none' ? 'Bodyweight' : e.equipment;

  const infoBlock = info ? `
    ${info.m ? `<div class="detail-section"><h3>Muscles</h3><p class="gold-text">${escHtml(info.m)}</p></div>` : ''}
    ${info.d ? `<div class="detail-section"><h3>About</h3><p>${escHtml(info.d)}</p></div>` : ''}
    ${info.h && info.h.length ? `<div class="detail-section"><h3>How to</h3><ol class="detail-list">${info.h.map(step => `<li>${escHtml(step)}</li>`).join('')}</ol></div>` : ''}
    ${info.t && info.t.length ? `<div class="detail-section"><h3>Tips</h3><ul class="detail-list">${info.t.map(tip => `<li>${escHtml(tip)}</li>`).join('')}</ul></div>` : ''}
  ` : `
    ${e.note ? `<div class="detail-section"><h3>Note</h3><p>${escHtml(e.note)}</p></div>` : ''}
    <p class="muted small">Detailed guide coming soon.</p>
  `;

  return `
    <div class="detail-overlay" data-action="close-ex">
      <div class="detail-sheet" onclick="event.stopPropagation()">
        <button class="detail-close" data-action="close-ex" aria-label="Close">×</button>
        <p class="muted small upper">${escHtml(catName)}</p>
        <h1 class="serif detail-title">${escHtml(e.name)}</h1>
        <div class="detail-stats">
          <span><strong>${e.sets}</strong> sets</span>
          <span><strong>${escHtml(e.reps)}</strong></span>
          ${e.rest ? `<span><strong>${e.rest}s</strong> rest</span>` : ''}
          <span>${escHtml(equip)}</span>
        </div>
        ${infoBlock}
      </div>
    </div>`;
}

function viewSettings() {
  const goalCards = GOALS.map(g => `
    <button class="goal-card ${g.id === state.goalId ? 'selected' : ''}" data-action="set-goal" data-goal="${g.id}">
      <span class="goal-name">${escHtml(g.name)}</span>
      ${g.id === state.goalId ? '<span class="goal-check">✓</span>' : ''}
    </button>`).join('');

  return `
    <header class="topbar"><h1 class="serif">Settings</h1></header>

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

    <p class="muted small center">Peak v1.0 · offline ready</p>`;
}

function viewTabBar() {
  if (state.tab === 'workout') return '';
  const tabs = [
    { id: 'today',    label: 'Today',    icon: '▲' },
    { id: 'progress', label: 'Progress', icon: '◈' },
    { id: 'library',  label: 'Library',  icon: '◇' },
    { id: 'settings', label: 'Settings', icon: '○' },
  ];
  return `<nav class="tabbar">${tabs.map(t => `
    <button class="tab ${t.id === state.tab ? 'active' : ''}" data-action="tab" data-tab="${t.id}">
      <span class="tab-icon">${t.icon}</span>
      <span class="tab-label">${t.label}</span>
    </button>`).join('')}</nav>`;
}

function render() {
  const el = root();
  if (!el) return;
  let body = '';
  if (state.tab === 'today')         body = viewToday();
  else if (state.tab === 'workout')  body = viewWorkout();
  else if (state.tab === 'progress') body = viewProgress();
  else if (state.tab === 'library')  body = viewLibrary();
  else if (state.tab === 'settings') body = viewSettings();

  const detail = state.detailId ? viewExerciseDetail() : '';
  el.innerHTML = `<div class="screen">${body}</div>${viewTabBar()}${detail}` +
    (state.toast ? `<div class="toast">${escHtml(state.toast)}</div>` : '');
}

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
  else if (action === 'lib-filter') setLibraryFilter(btn.dataset.cat);
  else if (action === 'open-ex') openExercise(btn.dataset.id);
  else if (action === 'close-ex') closeExercise();
  else if (action === 'log-weight') logWeight();
  else if (action === 'del-weight') removeWeight(btn.dataset.date);
});

init().catch((err) => {
  console.error(err);
  const el = root();
  if (el) el.innerHTML = `<div class="card"><h2>Error</h2><p class="muted">${escHtml(err.message)}</p></div>`;
});
