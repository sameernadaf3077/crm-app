import { Search, X } from 'lucide-react'
import { Button, Select, Spinner } from '@/components/ui'
import { DEAL_STAGE_META, DEAL_STAGE_ORDER } from './DealStage'

export default function DealsToolbar({
  searchInput,
  onSearchChange,
  stage,
  onStageChange,
  hasActiveFilters,
  onReset,
  isFetching,
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1 sm:max-w-sm">
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={searchInput}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search deals..."
          aria-label="Search deals"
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
        aria-label="Show stage"
        wrapperClassName="sm:w-48"
        value={stage}
        onChange={(event) => onStageChange(event.target.value)}
      >
        <option value="all">All stages</option>
        {DEAL_STAGE_ORDER.map((value) => (
          <option key={value} value={value}>
            {DEAL_STAGE_META[value].label}
          </option>
        ))}
      </Select>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          Clear filters
        </Button>
      )}

      {isFetching && <Spinner size="sm" label="Updating deals" />}
    </div>
  )
}