/**
 * Removes empty filter values so URLs and cache keys stay clean.
 * { status: 'all', search: '', page: 2 } -> { page: 2 }
 * @param {Record<string, any>} params
 * @returns {Record<string, any>}
 */
export function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '' && value !== 'all',
    ),
  )
}