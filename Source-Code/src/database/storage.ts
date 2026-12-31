import { DEFAULT_APP_STATE, DB_SCHEMA_VERSION, PersistedAppState, STORAGE_KEYS } from './schema';

let memoryFallbackState: PersistedAppState = { ...DEFAULT_APP_STATE };

function getWebStorage(): Storage | null {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore restricted storage environments.
  }
  return null;
}

export function loadAppState(): PersistedAppState {
  const storage = getWebStorage();
  if (!storage) {
    return memoryFallbackState;
  }

  try {
    const raw = storage.getItem(STORAGE_KEYS.APP_STATE);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    if (parsed.schemaVersion !== DB_SCHEMA_VERSION) {
      return DEFAULT_APP_STATE;
    }
    return {
      ...DEFAULT_APP_STATE,
      ...parsed,
      userStats: {
        ...DEFAULT_APP_STATE.userStats,
        ...(parsed.userStats ?? {}),
      },
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: PersistedAppState): void {
  memoryFallbackState = state;
  const storage = getWebStorage();
  if (!storage) return;

  try {
    storage.setItem(STORAGE_KEYS.APP_STATE, JSON.stringify(state));
  } catch {
    // Ignore quota or serialization errors safely.
  }
}

export function resetAppState(): PersistedAppState {
  const fresh: PersistedAppState = {
    ...DEFAULT_APP_STATE,
    userStats: { ...DEFAULT_APP_STATE.userStats },
    answerHistory: [],
    reviewMap: {},
  };
  saveAppState(fresh);
  return fresh;
}
