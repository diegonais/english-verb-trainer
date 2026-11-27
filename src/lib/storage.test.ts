import { describe, expect, it } from 'vitest'
import { readStored, writeStored, storageKeys, type StorageAdapter } from './storage'

function memoryStorage(): StorageAdapter {
  const values = new Map<string, string>()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value)
    },
  }
}
const validNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

describe('defensive local persistence', () => {
  it('uses versioned keys and reloads a saved value', () => {
    const storage = memoryStorage()
    expect(writeStored(storageKeys.progress, 42, storage)).toBe(true)
    expect(readStored(storageKeys.progress, 0, validNumber, storage)).toBe(42)
    expect(storage.getItem('progress')).toBe(null)
  })
  it('falls back for missing, malformed or invalid data', () => {
    const storage = memoryStorage()
    for (const raw of [null, '{', '"42"', 'null', '{}']) {
      if (raw !== null) storage.setItem(storageKeys.progress, raw)
      expect(readStored(storageKeys.progress, 0, validNumber, storage)).toBe(0)
    }
  })
  it('survives blocked reads and quota failures', () => {
    const storage = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('quota')
      },
    }
    expect(readStored(storageKeys.progress, 0, validNumber, storage)).toBe(0)
    expect(writeStored(storageKeys.progress, 42, storage)).toBe(false)
  })
})
