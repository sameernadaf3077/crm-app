import { useMemo } from 'react'
import { Badge, Skeleton } from '@/components/ui'
import useAuth from '@/features/auth/useAuth'
import { cn } from '@/utils/cn'
import TaskRow from './TaskRow'
import { BUCKET_META, BUCKET_ORDER, groupTasksByBucket } from './TaskGroups'

/** Renders the non-empty groups. Grouping is derived from `tasks`, so a toggle moves a row instantly. */
export default function TaskList({
  tasks,
  contactsById,
  dealsById,
  isDimmed,
  onToggle,
  onEdit,
  onDelete,
}) {
  const { can } = useAuth()
  const canUpdate = can('task:update')
  const canDelete = can('task:delete')

  const groups = useMemo(() => groupTasksByBucket(tasks), [tasks])

  return (
    <div className={cn('space-y-6 transition-opacity', isDimmed && 'opacity-60')}>
      {BUCKET_ORDER.filter((bucket) => groups[bucket].length > 0).map((bucket) => {
        const meta = BUCKET_META[bucket]
        return (
          <section
            key={bucket}
            aria-labelledby={`tasks-group-${bucket}`}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <header className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
              <span aria-hidden="true" className={cn('size-2.5 rounded-full', meta.dot)} />
              <h2
                id={`tasks-group-${bucket}`}
                className={cn('text-sm font-semibold', meta.text)}
              >
                {meta.label}
              </h2>
              <Badge>{groups[bucket].length}</Badge>
            </header>

            <ul className="divide-y divide-slate-100">
              {groups[bucket].map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  contact={contactsById[task.contactId]}
                  deal={dealsById[task.dealId]}
                  bucket={bucket}
                  canUpdate={canUpdate}
                  canDelete={canDelete}
                  onToggle={onToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

/** Same footprint as the real list, so the layout doesn't jump when data arrives. */
export function TaskListSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      {[4, 3].map((rows, groupIndex) => (
        <div
          key={groupIndex}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
            <Skeleton className="h-4 w-28" />
          </div>
          <div className="divide-y divide-slate-100">
            {Array.from({ length: rows }, (_, rowIndex) => (
              <div key={rowIndex} className="flex items-start gap-3 px-4 py-3">
                <Skeleton className="mt-0.5 size-4 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="h-3 w-3/5" />
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}