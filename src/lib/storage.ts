export interface StorageEnvelope<T> {
  version: number;
  updatedAt: string;
  data: T;
}

const memoryFallback = new Map<string, string>();

function getStorage(scope: "local" | "session"): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    const store = scope === "local" ? window.localStorage : window.sessionStorage;
    const probe = "__kora_probe__";
    store.setItem(probe, "1");
    store.removeItem(probe);
    return store;
  } catch {
    return null;
  }
}

export function readStorage<T>(
  key: string,
  version: number,
  fallback: T,
  validate?: (value: unknown) => value is T,
  scope: "local" | "session" = "local",
): T {
  const store = getStorage(scope);
  const raw = store ? store.getItem(key) : memoryFallback.get(key) ?? null;
  if (!raw) return fallback;

  try {
    const parsed = JSON.parse(raw) as Partial<StorageEnvelope<unknown>>;
    if (!parsed || typeof parsed !== "object" || parsed.version !== version) {
      return fallback;
    }
    if (validate && !validate(parsed.data)) {
      return fallback;
    }
    return parsed.data as T;
  } catch {
    try {
      store?.removeItem(key);
    } catch {
      // Ignore cleanup failure
    }
    memoryFallback.delete(key);
    return fallback;
  }
}

export function writeStorage<T>(
  key: string,
  version: number,
  data: T,
  scope: "local" | "session" = "local",
): boolean {
  const envelope: StorageEnvelope<T> = {
    version,
    updatedAt: new Date().toISOString(),
    data,
  };
  const serialized = JSON.stringify(envelope);
  const store = getStorage(scope);

  if (!store) {
    memoryFallback.set(key, serialized);
    return false;
  }

  try {
    store.setItem(key, serialized);
    return true;
  } catch {
    memoryFallback.set(key, serialized);
    return false;
  }
}

export function removeStorage(key: string, scope: "local" | "session" = "local"): void {
  const store = getStorage(scope);
  try {
    store?.removeItem(key);
  } catch {
    // Ignore
  }
  memoryFallback.delete(key);
}

export function hasStorageKey(key: string, scope: "local" | "session" = "local"): boolean {
  const store = getStorage(scope);
  if (!store) return memoryFallback.has(key);
  try {
    return store.getItem(key) !== null;
  } catch {
    return memoryFallback.has(key);
  }
}
