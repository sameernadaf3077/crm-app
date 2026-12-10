const compactCurrency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

/**
 * 1250000 -> "₹12.5L" (short form for chart axes). Returns "-" for non-numeric input.
 * @param {number | string | null | undefined} value
 * @returns {string}
 */
export function formatCompactCurrency(value) {
  const amount = Number(value)
  return Number.isFinite(amount) ? compactCurrency.format(amount) : '-'
}

const relativeFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

/**
 * ISO string -> "just now", "5 minutes ago", "yesterday", "2 months ago".
 * @param {string | null | undefined} isoString
 * @param {number} [now] injectable for tests
 * @returns {string}
 */
export function formatRelativeTime(isoString, now = Date.now()) {
  const time = new Date(isoString).getTime()
  if (!isoString || Number.isNaN(time)) return ''

  const seconds = Math.round((time - now) / 1000) // negative = in the past
  const abs = Math.abs(seconds)

  if (abs < 60) return 'just now'
  if (abs < 3600) return relativeFormatter.format(Math.round(seconds / 60), 'minute')
  if (abs < 86400) return relativeFormatter.format(Math.round(seconds / 3600), 'hour')
  if (abs < 2592000) return relativeFormatter.format(Math.round(seconds / 86400), 'day')
  return relativeFormatter.format(Math.round(seconds / 2592000), 'month')
}