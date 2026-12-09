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
  const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

export function formatDate(isoString) {
  if (!isoString) return '-'
  const date = new Date(isoString)
  return Number.isNaN(date.getTime()) ? '-' : dateFormatter.format(date)
}
const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/**
 * 45000 -> "₹45,000". Returns "-" for non-numeric input.
 * @param {number | string | null | undefined} value
 * @returns {string}
 */
export function formatCurrency(value) {
  const amount = Number(value)
  return Number.isFinite(amount) ? currencyFormatter.format(amount) : '-'
}
export function toDateInputValue(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}
export function fromDateInputValue(value) {
  return value ? new Date(`${value}T12:00:00`).toISOString() : null
}