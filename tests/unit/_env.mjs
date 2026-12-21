/**
 * Минимальная среда для нативных unit-тестов Node.js (без DOM и браузера).
 */
export function installMemoryStorage() {
  const map = new Map();
  const storage = {
    getItem(key) {
      const k = String(key);
      return map.has(k) ? map.get(k) : null;
    },
    setItem(key, val) {
      map.set(String(key), String(val));
    },
    removeItem(key) {
      map.delete(String(key));
    },
    clear() {
      map.clear();
    },
    get length() {
      return map.size;
    },
    key(idx) {
      return Array.from(map.keys())[idx] ?? null;
    },
  };
  globalThis.localStorage = storage;
  if (!globalThis.window) {
    globalThis.window = globalThis;
  }
  if (!globalThis.document) {
    const attrs = new Map();
    const classSet = new Set();
    globalThis.document = {
      documentElement: {
        getAttribute: (k) => attrs.get(k) ?? null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        removeAttribute: (k) => attrs.delete(k),
        classList: {
          add: (c) => classSet.add(c),
          remove: (c) => classSet.delete(c),
          toggle: (c, force) => (force === false ? classSet.delete(c) : classSet.add(c)),
          contains: (c) => classSet.has(c),
        },
      },
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, remove() {} }),
      body: { appendChild() {} },
    };
  }
  return storage;
}

export function clearPendingSaveTimer(runtimeCache) {
  if (runtimeCache?.saveStateTimer) {
    clearTimeout(runtimeCache.saveStateTimer);
    runtimeCache.saveStateTimer = null;
  }
  if (runtimeCache) {
    runtimeCache.saveStatePendingTarget = null;
  }
}
