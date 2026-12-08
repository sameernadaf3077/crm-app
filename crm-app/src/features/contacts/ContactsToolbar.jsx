import { Search, X } from 'lucide-react'
import { Button, Select, Spinner } from '@/components/ui'
import { CONTACT_STATUS_META } from './contactStatus'

export default function ContactsToolbar({
  searchInput,
  onSearchChange,
  status,
  onStatusChange,
  hasActiveFilters,
  onReset,
  isFetching,
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={searchInput}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search name, email, company..."
          aria-label="Search contacts"
          className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-9 pl-9 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 focus:outline-none"
        />
        {searchInput && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <Select
        aria-label="Filter by status"
        wrapperClassName="sm:w-44"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
      >
        <option value="all">All statuses</option>
        {Object.entries(CONTACT_STATUS_META).map(([value, { label }]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          Clear filters
        </Button>
      )}

      {/* Small hint that a background refetch is running (page/filter change) */}
      {isFetching && <Spinner size="sm" label="Updating results" />}
    </div>
  )
}