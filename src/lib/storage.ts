export interface StorageAdapter {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

export const storageKeys = {
  preferences: 'evt:v1:preferences',
  progress: 'evt:v1:progress',
} as const

export type StorageKey = (typeof storageKeys)[keyof typeof storageKeys]

function browserStorage(): StorageAdapter | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage
  } catch {
    return undefined
  }
}

export function readStored<T>(
  key: StorageKey,
  fallback: T,
  validate: (value: unknown) => value is T,
  storage: StorageAdapter | undefined = browserStorage(),
): T {
  try {
    const raw = storage?.getItem(key)
    if (!raw) return fallback
    const value: unknown = JSON.parse(raw)
    return validate(value) ? value : fallback
  } catch {
    return fallback
  }
}

export function writeStored<T>(
  key: StorageKey,
  value: T,
  storage: StorageAdapter | undefined = browserStorage(),
): boolean {
  try {
    if (!storage) return false
    storage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
