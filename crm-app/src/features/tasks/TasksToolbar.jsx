import { Search, X } from 'lucide-react'
import { Button, Select, Spinner } from '@/components/ui'
import { TASK_PRIORITY_META, TASK_STATUS_META } from './TaskMeta'

export default function TasksToolbar({
  searchInput,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  contactId,
  onContactChange,
  contacts,
  hasActiveFilters,
  onReset,
  isFetching,
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="relative flex-1 lg:max-w-xs">
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={searchInput}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search tasks..."
          aria-label="Search tasks"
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
        wrapperClassName="lg:w-40"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
      >
        <option value="all">All statuses</option>
        {Object.entries(TASK_STATUS_META).map(([value, { label }]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>

      <Select
        aria-label="Filter by priority"
        wrapperClassName="lg:w-40"
        value={priority}
        onChange={(event) => onPriorityChange(event.target.value)}
      >
        <option value="all">All priorities</option>
        {Object.entries(TASK_PRIORITY_META).map(([value, { label }]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>

      <Select
        aria-label="Filter by contact"
        wrapperClassName="lg:w-52"
        value={contactId}
        onChange={(event) => onContactChange(event.target.value)}
      >
        <option value="all">All contacts</option>
        {contacts.map((contact) => (
          <option key={contact.id} value={contact.id}>
            {contact.name}
          </option>
        ))}
      </Select>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          Clear filters
        </Button>
      )}

      {isFetching && <Spinner size="sm" label="Updating tasks" />}
    </div>
  )
}