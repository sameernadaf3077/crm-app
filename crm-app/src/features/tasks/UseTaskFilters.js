import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import useDebounce from '@/hooks/useDebounce'
import { TASK_PRIORITY, TASK_STATUS } from '@/utils/constants'

const STATUSES = Object.values(TASK_STATUS)
const PRIORITIES = Object.values(TASK_PRIORITY)

/** URL -> validated filter object. Anything invalid falls back to a safe default. */
function parseFilters(searchParams) {
  const status = searchParams.get('status')
  const priority = searchParams.get('priority')

  return {
    search: searchParams.get('q') ?? '',
    status: STATUSES.includes(status) ? status : 'all',
    priority: PRIORITIES.includes(priority) ? priority : 'all',
    contactId: searchParams.get('contact') || 'all',
  }
}

/** Filter object -> URL. Defaults are omitted so URLs stay clean. */
function toSearchParams(filters) {
  const params = new URLSearchParams()
  if (filters.search) params.set('q', filters.search)
  if (filters.status !== 'all') params.set('status', filters.status)
  if (filters.priority !== 'all') params.set('priority', filters.priority)
  if (filters.contactId !== 'all') params.set('contact', filters.contactId)
  return params
}

/**
 * Same pattern as useContactFilters (Day 5): URL is the source of truth, the search box has a
 * local copy for instant typing, and the debounced value is what reaches the URL.
 * There is no page number here because the task list is grouped, not paginated.
 */
export default function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])

  const setFilters = useCallback(
    (patch, { replace = false } = {}) => {
      setSearchParams(toSearchParams({ ...filters, ...patch }), { replace })
    },
    [filters, setSearchParams],
  )

  const [searchInput, setSearchInput] = useState(filters.search)
  const debouncedSearch = useDebounce(searchInput, 400)

  // Last search value we know the URL holds. Separates "I typed this" from "URL changed externally"
  const lastSyncedSearch = useRef(filters.search)

  // Latest setFilters in a ref, so the debounce effect depends ONLY on the debounced text
  const setFiltersRef = useRef(setFilters)
  useEffect(() => {
    setFiltersRef.current = setFilters
  })

  // Input -> URL, after the user stops typing. `replace` keeps Back from stepping through keystrokes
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
    hasActiveFilters:
      Boolean(filters.search) ||
      filters.status !== 'all' ||
      filters.priority !== 'all' ||
      filters.contactId !== 'all',
  }
}