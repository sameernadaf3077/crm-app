import { useEffect, useState } from 'react'

/**
 * Returns `value`, but only after it has stopped changing for `delay` ms.
 * Each change cancels the previous timer, so fast typing produces ONE update.
 * @template T
 * @param {T} value
 * @param {number} [delay]
 * @returns {T}
 */
export default function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timerId = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timerId) // cleanup cancels the pending update
  }, [value, delay])

  return debouncedValue
}