import { Briefcase, Calendar, Pencil, Trash2, User } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { cn } from '@/utils/cn'
import { TASK_STATUS } from '@/utils/constants'
import { formatDate } from '@/utils/formatters'
import { DUE_BUCKETS, getDueLabel } from './TaskGroups'
import { TASK_PRIORITY_META, TASK_STATUS_META } from './TaskMeta'

export default function TaskRow({
  task,
  contact,
  deal,
  bucket,
  canUpdate,
  canDelete,
  onToggle,
  onEdit,
  onDelete,
}) {
  const isDone = task.status === TASK_STATUS.DONE
  const priority = TASK_PRIORITY_META[task.priority]
  const status = TASK_STATUS_META[task.status]

  const dueClass =
    bucket === DUE_BUCKETS.OVERDUE
      ? 'font-medium text-red-600'
      : bucket === DUE_BUCKETS.TODAY
        ? 'font-medium text-amber-600'
        : 'text-slate-500'

  return (
    <li className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50">
      <input
        type="checkbox"
        checked={isDone}
        disabled={!canUpdate}
        onChange={() => onToggle(task)}
        aria-label={isDone ? `Mark "${task.title}" as not done` : `Mark "${task.title}" as done`}
        className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-slate-300 accent-brand-600 disabled:cursor-not-allowed"
      />

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'text-sm font-medium',
            isDone ? 'text-slate-400 line-through' : 'text-slate-900',
          )}
        >
          {task.title}
        </p>
        {task.description && (
          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{task.description}</p>
        )}

        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          {task.dueDate && (
            <span className={cn('inline-flex items-center gap-1', isDone && 'text-slate-400')}>
              <Calendar size={12} aria-hidden="true" />
              {isDone ? (
                formatDate(task.dueDate)
              ) : (
                <>
                  {bucket === DUE_BUCKETS.OVERDUE && <span className="sr-only">Overdue: </span>}
                  <span className={dueClass}>{getDueLabel(task.dueDate)}</span>
                  <span className="text-slate-400">&middot; {formatDate(task.dueDate)}</span>
                </>
              )}
            </span>
          )}
          {contact && (
            <span className="inline-flex items-center gap-1">
              <User size={12} aria-hidden="true" />
              {contact.name}
            </span>
          )}
          {deal && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <Briefcase size={12} aria-hidden="true" />
              <span className="truncate">{deal.title}</span>
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center">
        {task.status === TASK_STATUS.IN_PROGRESS && (
          <Badge variant={status.variant}>{status.label}</Badge>
        )}
        <Badge variant={priority?.variant}>{priority?.label ?? task.priority}</Badge>

        <div className="flex">
          {canUpdate && (
            <Button
              variant="ghost"
              size="sm"
              className="px-2"
              aria-label={`Edit ${task.title}`}
              onClick={() => onEdit(task)}
            >
              <Pencil size={16} aria-hidden="true" />
            </Button>
          )}
          {canDelete && (
            <Button
              variant="ghost"
              size="sm"
              className="px-2 text-red-600 hover:bg-red-50"
              aria-label={`Delete ${task.title}`}
              onClick={() => onDelete(task)}
            >
              <Trash2 size={16} aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </li>
  )
}