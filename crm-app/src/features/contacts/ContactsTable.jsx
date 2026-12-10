import { ArrowDown, ArrowUp, ChevronsUpDown, ListPlus, Pencil, Trash2 } from 'lucide-react'
import { Avatar, Badge, Button, Skeleton } from '@/components/ui'
import Can from '@/features/auth/Can'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/formatters'
import { CONTACT_STATUS_META } from './contactStatus'

const COLUMNS = [
  { key: 'name', label: 'Contact', sortable: true },
  { key: 'company', label: 'Company', sortable: true },
  { key: 'phone', label: 'Phone', sortable: false },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'createdAt', label: 'Added', sortable: true },
]

const HEADER_CLASS = 'px-5 py-3 text-xs font-semibold tracking-wide text-slate-500 uppercase'

function HeaderCell({ column, sort, order, onSort }) {
  if (!column.sortable) {
    return (
      <th scope="col" className={HEADER_CLASS}>
        {column.label}
      </th>
    )
  }

  const isActive = sort === column.key
  const Icon = !isActive ? ChevronsUpDown : order === 'asc' ? ArrowUp : ArrowDown

  return (
    <th
      scope="col"
      aria-sort={isActive ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={HEADER_CLASS}
    >
      <button
        type="button"
        onClick={() => onSort(column.key)}
        className={cn(
          'inline-flex items-center gap-1.5 uppercase transition-colors hover:text-slate-900',
          isActive && 'text-slate-900',
        )}
      >
        {column.label}
        <Icon size={14} aria-hidden="true" className={isActive ? 'text-brand-600' : 'text-slate-400'} />
      </button>
    </th>
  )
}

function SkeletonRow() {
  return (
    <tr>
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3 w-44" />
          </div>
        </div>
      </td>
      <td className="px-5 py-3">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3 w-20" />
        </div>
      </td>
      <td className="px-5 py-3">
        <Skeleton className="h-3.5 w-28" />
      </td>
      <td className="px-5 py-3">
        <Skeleton className="h-5 w-16 rounded-full" />
      </td>
      <td className="px-5 py-3">
        <Skeleton className="h-3.5 w-20" />
      </td>
      <td className="px-5 py-3">
        <Skeleton className="ml-auto h-8 w-24" />
      </td>
    </tr>
  )
}

export default function ContactsTable({
  contacts,
  isLoading,
  isDimmed,
  sort,
  order,
  onSort,
  onEdit,
  onDelete,
  onAddTask,
  skeletonRows = 10,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] text-left text-sm" aria-busy={isLoading}>
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr>
            {COLUMNS.map((column) => (
              <HeaderCell key={column.key} column={column} sort={sort} order={order} onSort={onSort} />
            ))}
            <th scope="col" className={HEADER_CLASS}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>

        <tbody className={cn('divide-y divide-slate-100 transition-opacity', isDimmed && 'opacity-50')}>
          {isLoading
            ? Array.from({ length: skeletonRows }, (_, index) => <SkeletonRow key={index} />)
            : contacts.map((contact) => {
                const status = CONTACT_STATUS_META[contact.status]
                return (
                  <tr key={contact.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={contact.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">{contact.name}</p>
                          <p className="truncate text-xs text-slate-500">{contact.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-slate-900">{contact.company || '-'}</p>
                      {contact.jobTitle && (
                        <p className="text-xs text-slate-500">{contact.jobTitle}</p>
                      )}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-slate-600">
                      {contact.phone || '-'}
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant={status?.variant}>{status?.label ?? contact.status}</Badge>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-slate-600">
                      {formatDate(contact.createdAt)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Can permission="task:create">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="px-2"
                            aria-label={`Add task for ${contact.name}`}
                            title="Add task"
                            onClick={() => onAddTask(contact)}
                          >
                            <ListPlus size={16} aria-hidden="true" />
                          </Button>
                        </Can>
                        <Can permission="contact:update">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="px-2"
                            aria-label={`Edit ${contact.name}`}
                            onClick={() => onEdit(contact)}
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </Button>
                        </Can>
                        <Can permission="contact:delete">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="px-2 text-red-600 hover:bg-red-50"
                            aria-label={`Delete ${contact.name}`}
                            onClick={() => onDelete(contact)}
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </Button>
                        </Can>
                      </div>
                    </td>
                  </tr>
                )
              })}
        </tbody>
      </table>
    </div>
  )
}