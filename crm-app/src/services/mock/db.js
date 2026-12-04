import { STORAGE_KEYS } from '@/utils/constants'
import { buildSeedData } from './seed'

/** Bump this when the data shape changes: old localStorage data is then discarded and re-seeded. */
const DB_VERSION = 1

/** In-memory copy so we don't JSON.parse localStorage on every request. */
let cache = null

function isValidDb(db) {
  return (
    Boolean(db) &&
    db.version === DB_VERSION &&
    Array.isArray(db.contacts) &&
    Array.isArray(db.deals) &&
    Array.isArray(db.tasks)
  )
}

/** Writes the whole database to localStorage. Call after every mutation. */
export function persist() {
  try {
    localStorage.setItem(STORAGE_KEYS.DB, JSON.stringify(cache))
  } catch (error) {
    console.warn('[mock-db] Could not persist data', error)
  }
}

/** Replaces everything with fresh seed data. */
export function resetDb() {
  cache = { version: DB_VERSION, ...buildSeedData() }
  persist()
  return cache
}

/** Returns the live database object. Seeds it on first run or when stored data is invalid. */
export function getDb() {
  if (cache) return cache

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DB)
    const parsed = raw ? JSON.parse(raw) : null
    if (isValidDb(parsed)) {
      cache = parsed
      return cache
    }
  } catch (error) {
    console.warn('[mock-db] Stored data is corrupted, re-seeding', error)
  }

  return resetDb()
}

/** @param {string} prefix e.g. 'contact' -> 'contact_3f9a1c2b' */
export function generateId(prefix) {
  const random =
    globalThis.crypto?.randomUUID?.().slice(0, 8) ?? Math.random().toString(36).slice(2, 10)
  return `${prefix}_${random}`
}