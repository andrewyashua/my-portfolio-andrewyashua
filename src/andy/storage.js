/**
 * Safe browser storage wrapper with try/catch and in-memory fallback.
 */

const memoryLocal = new Map();
const memorySession = new Map();

export const STORAGE_KEYS = {
  NAME: 'andy:name',
  LANE: 'andy:lane',
  VISITED: 'andy:visited',
  SOUND: 'andy:sound',
  ENABLED: 'andy_enabled',
  GREETED: 'andy:greeted',
};

function readFrom(store, mem, key) {
  try {
    if (typeof window !== 'undefined' && window[store]) {
      const val = window[store].getItem(key);
      if (val !== null) return val;
    }
  } catch (e) {}
  return mem.has(key) ? mem.get(key) : null;
}

function writeTo(store, mem, key, val) {
  const str = String(val);
  mem.set(key, str);
  try {
    if (typeof window !== 'undefined' && window[store]) {
      window[store].setItem(key, str);
    }
  } catch (e) {}
}

function removeFrom(store, mem, key) {
  mem.delete(key);
  try {
    if (typeof window !== 'undefined' && window[store]) {
      window[store].removeItem(key);
    }
  } catch (e) {}
}

export const storage = {
  get(key, fallback = null) {
    const v = readFrom('localStorage', memoryLocal, key);
    return v !== null ? v : fallback;
  },
  set(key, val) {
    writeTo('localStorage', memoryLocal, key, val);
  },
  remove(key) {
    removeFrom('localStorage', memoryLocal, key);
  },
  getSession(key, fallback = null) {
    const v = readFrom('sessionStorage', memorySession, key);
    return v !== null ? v : fallback;
  },
  setSession(key, val) {
    writeTo('sessionStorage', memorySession, key, val);
  },
  removeSession(key) {
    removeFrom('sessionStorage', memorySession, key);
  },
  clearAndyKeys() {
    [STORAGE_KEYS.NAME, STORAGE_KEYS.LANE, STORAGE_KEYS.VISITED, STORAGE_KEYS.SOUND].forEach((k) =>
      removeFrom('localStorage', memoryLocal, k)
    );
    removeFrom('sessionStorage', memorySession, STORAGE_KEYS.GREETED);
  },
};
