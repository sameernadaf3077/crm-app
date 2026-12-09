/**
 * Copies server-side field errors ({ email: 'Already exists' }) onto React Hook Form fields.
 * Focuses the first failing input. Returns true if at least one field error was applied;
 * when it returns false, show the error as a form-level banner instead.
 * @param {Error & { errors?: Record<string, string> }} error
 * @param {Function} setError RHF's setError
 * @param {string[]} allowedFields only fields that exist in the form
 * @returns {boolean}
 */
export function applyServerErrors(error, setError, allowedFields) {
  const entries = Object.entries(error?.errors ?? {}).filter(([field]) =>
    allowedFields.includes(field),
  )

  entries.forEach(([field, message], index) => {
    setError(field, { type: 'server', message }, { shouldFocus: index === 0 })
  })

  return entries.length > 0
}