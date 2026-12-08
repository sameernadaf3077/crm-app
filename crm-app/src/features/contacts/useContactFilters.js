import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import useDebounce from '@/hooks/useDebounce'
import { CONTACT_STATUS } from '@/utils/constants'

export const PAGE_SIZE = 10

const SORTABLE_FIELDS = ['name', 'company', 'status', 'createdAt']
const STATUSES = Object.values(CONTACT_STATUS)
const DEFAULT_SORT = 'createdAt'

/** Newest first for dates, A-Z for text. */
const defaultOrderFor = (sort) => (sort === DEFAULT_SORT ? 'desc' : 'asc')

/** URL -> validated filter object. Anything invalid falls back to a safe default. */
function parseFilters(searchParams) {
  const status = searchParams.get('status')
  const sort = searchParams.get('sort')
  const order = searchParams.get('order')
  const page = Number.parseInt(searchParams.get('page'), 10)

  const safeSort = SORTABLE_FIELDS.includes(sort) ? sort : DEFAULT_SORT

  return {
    search: searchParams.get('q') ?? '',
    status: STATUSES.includes(status) ? status : 'all',
    sort: safeSort,
    order: order === 'asc' || order === 'desc' ? order : defaultOrderFor(safeSort),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

/** Filter object -> URL. Default values are omitted so URLs stay short and clean. */
function toSearchParams(filters) {
  const params = new URLSearchParams()
  if (filters.search) params.set('q', filters.search)
  if (filters.status !== 'all') params.set('status', filters.status)
  if (!(filters.sort === DEFAULT_SORT && filters.order === 'desc')) {
    params.set('sort', filters.sort)
    params.set('order', filters.order)
  }
  if (filters.page > 1) params.set('page', String(filters.page))
  return params
}

/**
 * All contact list state, stored in the URL.
 * `searchInput` is the text box value (instant). `filters.search` is the debounced value in the URL.
 */
export default function useContactFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])

  /**
   * Merge a patch into the filters and write it to the URL.
   * Page resets to 1 unless the patch sets the page itself.
   */
  const setFilters = useCallback(
    (patch, { replace = false } = {}) => {
      const resetsPage = !('page' in patch)
      setSearchParams(toSearchParams({ ...filters, ...(resetsPage && { page: 1 }), ...patch }), {
        replace,
      })
    },
    [filters, setSearchParams],
  )

  /* ---- search box <-> URL sync ---- */
  const [searchInput, setSearchInput] = useState(filters.search)
  const debouncedSearch = useDebounce(searchInput, 400)

  // Last value we know the URL holds. Lets us tell "I typed this" from "URL changed externally".
  const lastSyncedSearch = useRef(filters.search)

  // Keep the latest setFilters in a ref so the effect below depends ONLY on the debounced text
  const setFiltersRef = useRef(setFilters)
  useEffect(() => {
    setFiltersRef.current = setFilters
  })

  // Input -> URL (after the user stops typing). `replace` keeps Back from stepping through keystrokes
  useEffect(() => {
    const next = debouncedSearch.trim()
    if (next === lastSyncedSearch.current) return
    lastSyncedSearch.current = next
    setFiltersRef.current({ search: next }, { replace: true })
  }, [debouncedSearch])

  // URL -> input, only for EXTERNAL changes (Back/Forward button, pasted link)
  useEffect(() => {
    if (filters.search !== lastSyncedSearch.current) {
      lastSyncedSearch.current = filters.search
      setSearchInput(filters.search)
    }
  }, [filters.search])

  const resetFilters = useCallback(() => {
    lastSyncedSearch.current = ''
    setSearchInput('')
    setSearchParams(new URLSearchParams())
  }, [setSearchParams])

  return {
    filters,
    searchInput,
    setSearchInput,
    setFilters,
    resetFilters,
    hasActiveFilters: Boolean(filters.search) || filters.status !== 'all',
  }
}