// Gym Sister — IndexedDB persistence layer
import { dateKey } from './data.js';

const DB_NAME = 'gym-sister';
const DB_VERSION = 1;

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains('sessions')) {
        const s = d.createObjectStore('sessions', { keyPath: 'id' });
        s.createIndex('date', 'date', { unique: false });
      }
      if (!d.objectStoreNames.contains('settings')) {
        d.createObjectStore('settings', { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

let _dbPromise = null;
function db() {
  if (!_dbPromise) _dbPromise = openDB();
  return _dbPromise;
}

async function store(name, mode) {
  const d = await db();
  return d.transaction(name, mode).objectStore(name);
}

export async function getSetting(key, fallback = null) {
  const s = await store('settings', 'readonly');
  return new Promise((resolve, reject) => {
    const r = s.get(key);
    r.onsuccess = () => resolve(r.result ? r.result.value : fallback);
    r.onerror = () => reject(r.error);
  });
}

export async function setSetting(key, value) {
  const s = await store('settings', 'readwrite');
  return new Promise((resolve, reject) => {
    const r = s.put({ key, value });
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
  });
}

export async function saveSession(session) {
  const s = await store('sessions', 'readwrite');
  return new Promise((resolve, reject) => {
    const r = s.put(session);
    r.onsuccess = () => resolve(session);
    r.onerror = () => reject(r.error);
  });
}

export async function getAllSessions() {
  const s = await store('sessions', 'readonly');
  return new Promise((resolve, reject) => {
    const r = s.getAll();
    r.onsuccess = () => {
      const list = (r.result || []).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      resolve(list);
    };
    r.onerror = () => reject(r.error);
  });
}

export async function getSessionByDate(date) {
  const s = await store('sessions', 'readonly');
  const idx = s.index('date');
  return new Promise((resolve, reject) => {
    const r = idx.getAll(date);
    r.onsuccess = () => resolve((r.result && r.result[0]) || null);
    r.onerror = () => reject(r.error);
  });
}

export async function deleteAllData() {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(['sessions', 'settings'], 'readwrite');
    t.objectStore('sessions').clear();
    t.objectStore('settings').clear();
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

export async function exportData() {
  const sessions = await getAllSessions();
  const goalId = await getSetting('goalId', 'all');
  return {
    app: 'gym-sister',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: { goalId },
    sessions,
  };
}

export async function importData(data) {
  if (!data || data.app !== 'gym-sister') {
    throw new Error('Invalid backup file');
  }
  await deleteAllData();
  if (data.settings && data.settings.goalId) {
    await setSetting('goalId', data.settings.goalId);
  }
  const list = Array.isArray(data.sessions) ? data.sessions : [];
  const s = await store('sessions', 'readwrite');
  await Promise.all(list.map(rec => new Promise((resolve, reject) => {
    const r = s.put(rec);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
  })));
  return { imported: list.length };
}

export function computeStreak(sessions) {
  if (!sessions || !sessions.length) return 0;
  const dates = new Set(sessions.map(s => s.date));
  const today = new Date();
  let cursor = new Date(today);
  if (!dates.has(dateKey(today))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (dates.has(dateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
