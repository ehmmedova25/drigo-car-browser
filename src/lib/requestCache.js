// Minimal hand-rolled in-memory cache: a keyed store plus the two operations
// the data layer actually needs (peek without triggering work, and drop an
// entry so the next read is forced to go back to the "server"). No TTL/LRU —
// the catalog and booking list are tiny, and invalidation is explicit
// (mockApi clears the relevant entries itself after a mutation) rather than
// time-based.
export function createCache() {
  const store = new Map();

  return {
    get(key) {
      return store.has(key) ? store.get(key) : undefined;
    },
    set(key, value) {
      store.set(key, value);
    },
    delete(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}
