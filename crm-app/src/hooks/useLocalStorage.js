import { useCallback, useMemo, useSyncExternalStore } from 'react'

/** Every mounted hook subscribes here, so one component's write updates all the others. */
const listeners = new Set()

function subscribe(listener) {
  listeners.add(listener)
  window.addEventListener('storage', listener) // changes made in OTHER tabs
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null // storage blocked: behave as "nothing saved"
  }
}

/**
 * A localStorage value as React state. Components using the same key stay in sync, even
 * across tabs. The value is validated by the CALLER (never trust what is stored).
 * @template T
 * @param {string} key
 * @param {T} defaultValue keep it stable (a constant), not a fresh object each render
 * @returns {[T, (next: T) => void]}
 */
export default function useLocalStorage(key, defaultValue) {
  // The snapshot is the raw string, so React can compare it by value and avoid extra renders
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  )

  const value = useMemo(() => {
    if (raw === null) return defaultValue
    try {
      return JSON.parse(raw)
    } catch {
      return defaultValue // corrupted JSON
    }
  }, [raw, defaultValue])

  const setValue = useCallback(
    (next) => {
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        // Storage unavailable (private mode, quota): nothing to persist
      }
      listeners.forEach((listener) => listener()) // same-tab "storage" events don't fire
    },
    [key],
  )

  return [value, setValue]
}