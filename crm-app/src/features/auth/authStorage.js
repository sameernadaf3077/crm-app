import { STORAGE_KEYS } from '@/utils/constants'

/**
 * "Remember me" checked   -> localStorage   (survives closing the browser)
 * "Remember me" unchecked -> sessionStorage (cleared when the tab closes)
 * Storage is accessed through getters because merely touching localStorage can throw
 * (blocked cookies, some private modes), so every access sits inside try/catch.
 */
function readFrom(getStorage, remember) {
  try {
    const parsed = JSON.parse(getStorage().getItem(STORAGE_KEYS.SESSION) ?? 'null')
    return parsed?.token && parsed?.user
      ? { user: parsed.user, token: parsed.token, remember }
      : null
  } catch {
    return null // corrupted JSON or storage unavailable: treat as "not logged in"
  }
}

/** @returns {{ user: object, token: string, remember: boolean } | null} */
export function loadSession() {
  return readFrom(() => localStorage, true) ?? readFrom(() => sessionStorage, false)
}

export function clearSession() {
  for (const getStorage of [() => localStorage, () => sessionStorage]) {
    try {
      getStorage().removeItem(STORAGE_KEYS.SESSION)
    } catch {
      // Storage unavailable: nothing to clear
    }
  }
}

/**
 * Writes the session to the chosen storage and removes any stale copy from the OTHER one.
 * It deliberately does NOT remove the key from the chosen storage first: a remove-then-set
 * would fire a "removed" storage event in other tabs, and cross-tab logout would sign them
 * out by mistake.
 */
export function saveSession({ user, token }, remember) {
  const [target, other] = remember
    ? [() => localStorage, () => sessionStorage]
    : [() => sessionStorage, () => localStorage]

  try {
    other().removeItem(STORAGE_KEYS.SESSION)
  } catch {
    // Storage unavailable: nothing to clear
  }
  try {
    target().setItem(STORAGE_KEYS.SESSION, JSON.stringify({ user, token }))
  } catch {
    // Session still works in memory for this page load
  }
}