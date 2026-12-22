/**
 * Tiny localStorage-backed store for `useSyncExternalStore`. It survives blocked
 * storage (private mode) by keeping the value in memory, and follows other tabs.
 */
export function createBrowserStore<T extends object>(key: string, initial: T) {
  let value: T | undefined;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  function get(): T {
    if (value === undefined) {
      try {
        value = { ...initial, ...JSON.parse(localStorage.getItem(key) ?? "{}") } as T;
      } catch {
        value = initial;
      }
    }
    return value;
  }

  function set(patch: Partial<T>) {
    value = { ...get(), ...patch };
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage unavailable: the choice lasts until the page is closed.
    }
    notify();
  }

  function onStorage(event: StorageEvent) {
    if (event.key !== key) return;
    value = undefined;
    notify();
  }

  function subscribe(listener: () => void) {
    if (listeners.size === 0) window.addEventListener("storage", onStorage);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) window.removeEventListener("storage", onStorage);
    };
  }

  return { get, set, subscribe, getServer: () => initial };
}
