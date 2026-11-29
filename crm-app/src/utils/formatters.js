/**
 * "Alex Morgan" -> "AM". Falls back to "?" for empty names.
 * @param {string} [name]
 * @returns {string}
 */
export function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || '?'
  )
}