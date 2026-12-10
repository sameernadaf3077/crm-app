import { TASK_STATUS } from '@/utils/constants'

export const DUE_BUCKETS = {
  OVERDUE: 'overdue',
  TODAY: 'today',
  UPCOMING: 'upcoming',
  NO_DATE: 'noDate',
  COMPLETED: 'completed',
}

/** Display order of the groups on the page. */
export const BUCKET_ORDER = [
  DUE_BUCKETS.OVERDUE,
  DUE_BUCKETS.TODAY,
  DUE_BUCKETS.UPCOMING,
  DUE_BUCKETS.NO_DATE,
  DUE_BUCKETS.COMPLETED,
]

/** Full class strings only, so Tailwind can find them. */
export const BUCKET_META = {
  [DUE_BUCKETS.OVERDUE]: { label: 'Overdue', dot: 'bg-red-500', text: 'text-red-700' },
  [DUE_BUCKETS.TODAY]: { label: 'Due today', dot: 'bg-amber-500', text: 'text-amber-700' },
  [DUE_BUCKETS.UPCOMING]: { label: 'Upcoming', dot: 'bg-brand-500', text: 'text-slate-800' },
  [DUE_BUCKETS.NO_DATE]: { label: 'No due date', dot: 'bg-slate-400', text: 'text-slate-800' },
  [DUE_BUCKETS.COMPLETED]: { label: 'Completed', dot: 'bg-emerald-500', text: 'text-slate-800' },
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

function startOfLocalDay(value) {
  const date = new Date(value)
  date.setHours(0, 0, 0, 0)
  return date
}

/**
 * Whole calendar days from today until `isoString` (negative = in the past), or null.
 * Compares LOCAL calendar days. Math.round absorbs the 23/25-hour days of daylight saving.
 * @param {string | null | undefined} isoString
 * @returns {number | null}
 */
export function daysUntil(isoString) {
  if (!isoString) return null
  const due = new Date(isoString)
  if (Number.isNaN(due.getTime())) return null
  return Math.round((startOfLocalDay(due) - startOfLocalDay(new Date())) / MS_PER_DAY)
}

/** Which group a task belongs to. Completed wins over everything else. */
export function getDueBucket(task) {
  if (task.status === TASK_STATUS.DONE) return DUE_BUCKETS.COMPLETED
  const days = daysUntil(task.dueDate)
  if (days === null) return DUE_BUCKETS.NO_DATE
  if (days < 0) return DUE_BUCKETS.OVERDUE
  if (days === 0) return DUE_BUCKETS.TODAY
  return DUE_BUCKETS.UPCOMING
}

/** "Today", "Tomorrow", "Yesterday", "3 days overdue", "In 5 days". Empty string if no date. */
export function getDueLabel(isoString) {
  const days = daysUntil(isoString)
  if (days === null) return ''
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days === -1) return 'Yesterday'
  return days < 0 ? `${-days} days overdue` : `In ${days} days`
}

/** { overdue: [...], today: [...], ... } Every bucket exists, even when empty. */
export function groupTasksByBucket(tasks) {
  const groups = Object.fromEntries(BUCKET_ORDER.map((bucket) => [bucket, []]))
  for (const task of tasks) groups[getDueBucket(task)].push(task)
  return groups
}

/** Numbers for the progress card. Always derived, never stored. */
export function summarizeTasks(tasks) {
  const groups = groupTasksByBucket(tasks)
  const done = groups[DUE_BUCKETS.COMPLETED].length
  return {
    total: tasks.length,
    done,
    overdue: groups[DUE_BUCKETS.OVERDUE].length,
    today: groups[DUE_BUCKETS.TODAY].length,
    percent: tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100),
  }
}