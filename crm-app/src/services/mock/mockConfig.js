import { STORAGE_KEYS } from '@/utils/constants'

function numberFromEnv(value, fallback) {
  const parsed = Number(value)
  return value !== undefined && value !== '' && Number.isFinite(parsed) ? parsed : fallback
}

const ENV_DEFAULTS = {
  delayMs: numberFromEnv(import.meta.env.VITE_MOCK_DELAY_MS, 600),
  errorRate: numberFromEnv(import.meta.env.VITE_MOCK_ERROR_RATE, 0),
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MOCK_SETTINGS)
    return raw ? { ...ENV_DEFAULTS, ...JSON.parse(raw) } : { ...ENV_DEFAULTS }
  } catch {
    return { ...ENV_DEFAULTS }
  }
}

let settings = load()

/** @returns {{ delayMs: number, errorRate: number }} */
export function getMockSettings() {
  return { ...settings }
}

/**
 * Changes mock behaviour at runtime (used by the API Lab page). Saved in localStorage,
 * so it survives refreshes and takes priority over .env values.
 * @param {Partial<{ delayMs: number, errorRate: number }>} patch
 */
export function updateMockSettings(patch) {
  settings = { ...settings, ...patch }
  settings.delayMs = Math.max(0, Number(settings.delayMs) || 0)
  settings.errorRate = Math.min(1, Math.max(0, Number(settings.errorRate) || 0))

  try {
    localStorage.setItem(STORAGE_KEYS.MOCK_SETTINGS, JSON.stringify(settings))
  } catch {
    // Storage unavailable (private mode, quota): settings still work for this session
  }
  return { ...settings }
}