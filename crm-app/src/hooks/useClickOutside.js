import { useEffect, useRef } from 'react'

/**
 * Calls `handler` when the user clicks outside the element in `ref`.
 * The handler is kept in a ref so the listener is not re-attached on every render.
 */
export default function useClickOutside(ref, handler) {
  const handlerRef = useRef(handler)

  useEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    const listener = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        handlerRef.current(event)
      }
    }
    document.addEventListener('mousedown', listener)
    return () => document.removeEventListener('mousedown', listener)
  }, [ref])
}