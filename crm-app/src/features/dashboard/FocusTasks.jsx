import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import { ROUTES } from '@/utils/constants'
import { DUE_BUCKETS, getDueBucket, getDueLabel } from '@/features/tasks/TaskGroups'
import DashboardCard from './DashboardCard'

const VISIBLE_COUNT = 6

/** Overdue + due-today tasks. Ticking one reuses Day 8's optimistic toggle, so it vanishes instantly. */
export default function FocusTasks({ tasks, query, contactsById, canUpdate, onComplete }) {
  const visible = tasks.slice(0, VISIBLE_COUNT)
  const hidden = tasks.length - visible.length

  return (
    <DashboardCard
      title="Needs attention"
      description="Overdue and due today"
      queries={[query]}
      isEmpty={tasks.length === 0}
      emptyIcon={CheckCircle2}
      emptyText="You're all caught up. Nothing is overdue or due today."
      action={
        <Link to={ROUTES.TASKS} className="text-sm font-medium text-brand-600 hover:underline">
          View all tasks{hidden > 0 ? ` (+${hidden})` : ''}
        </Link>
      }
    >
      <ul className="-my-2 divide-y divide-slate-100">
        {visible.map((task) => {
          const isOverdue = getDueBucket(task) === DUE_BUCKETS.OVERDUE
          const contact = contactsById[task.contactId]

          return (
            <li key={task.id} className="flex items-start gap-3 py-3">
              <input
                type="checkbox"
                checked={false}
                disabled={!canUpdate}
                onChange={() => onComplete(task)}
                aria-label={`Mark "${task.title}" as done`}
                className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-slate-300 accent-brand-600 disabled:cursor-not-allowed"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{task.title}</p>
                {contact && <p className="truncate text-xs text-slate-500">{contact.name}</p>}
              </div>
              <p
                className={cn(
                  'shrink-0 text-xs font-medium',
                  isOverdue ? 'text-red-600' : 'text-amber-600',
                )}
              >
                {isOverdue && <span className="sr-only">Overdue: </span>}
                {getDueLabel(task.dueDate)}
              </p>
            </li>
          )
        })}
      </ul>
    </DashboardCard>
  )
}