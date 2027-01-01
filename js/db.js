// Gym Sister — IndexedDB persistence layer (v2)
import { dateKey } from './data.js';

const DB_NAME = 'gym-sister';
const DB_VERSION = 2;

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
      if (!d.objectStoreNames.contains('weights')) {
        d.createObjectStore('weights', { keyPath: 'date' });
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

export async function saveWeight(entry) {
  const s = await store('weights', 'readwrite');
  return new Promise((resolve, reject) => {
    const r = s.put(entry);
    r.onsuccess = () => resolve(entry);
    r.onerror = () => reject(r.error);
  });
}

export async function getWeights() {
  const s = await store('weights', 'readonly');
  return new Promise((resolve, reject) => {
    const r = s.getAll();
    r.onsuccess = () => {
      const list = (r.result || []).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
      resolve(list);
    };
    r.onerror = () => reject(r.error);
  });
}

export async function deleteWeight(date) {
  const s = await store('weights', 'readwrite');
  return new Promise((resolve, reject) => {
    const r = s.delete(date);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
  });
}

export async function deleteAllData() {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(['sessions', 'settings', 'weights'], 'readwrite');
    t.objectStore('sessions').clear();
    t.objectStore('settings').clear();
    t.objectStore('weights').clear();
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

export async function exportData() {
  const sessions = await getAllSessions();
  const weights = await getWeights();
  const goalId = await getSetting('goalId', 'all');
  return {
    app: 'gym-sister',
    version: 2,
    exportedAt: new Date().toISOString(),
    settings: { goalId },
    sessions,
    weights,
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
  const sessions = Array.isArray(data.sessions) ? data.sessions : [];
  const sSess = await store('sessions', 'readwrite');
  await Promise.all(sessions.map(rec => new Promise((resolve, reject) => {
    const r = sSess.put(rec);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
  })));
  const weights = Array.isArray(data.weights) ? data.weights : [];
  const sW = await store('weights', 'readwrite');
  await Promise.all(weights.map(rec => new Promise((resolve, reject) => {
    const r = sW.put(rec);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
  })));
  return { imported: sessions.length, weights: weights.length };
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
