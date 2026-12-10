import { CONTACT_STATUS_META } from '@/features/contacts/contactStatus'
import {
  DEAL_STAGE_META,
  DEAL_STAGE_ORDER,
  groupDealsByStage,
  sumDealValues,
} from '@/features/deals/dealStage'
import { DUE_BUCKETS, getDueBucket } from '@/features/tasks/taskGroups'
import { TASK_PRIORITY_META } from '@/features/tasks/taskMeta'
import { DEAL_STAGES, TASK_PRIORITY, TASK_STATUS } from '@/utils/constants'
import { formatCurrency } from '@/utils/formatters'
import { CONTACT_STATUS_COLORS, PRIORITY_COLORS, STAGE_COLORS } from './chartTheme'

/**
 * Pure functions: arrays in, plain objects out. No React, no fetching, no side effects.
 * That makes them trivial to unit test with fixed data.
 */

const DAY_MS = 24 * 60 * 60 * 1000
const MONTH_LABEL = new Intl.DateTimeFormat('en-GB', { month: 'short' })

const monthKey = (date) => `${date.getFullYear()}-${date.getMonth()}`

/** Totals for the contacts card and the status donut. */
export function getContactStats(contacts) {
  const since = Date.now() - 30 * DAY_MS

  return {
    total: contacts.length,
    recent: contacts.filter((contact) => new Date(contact.createdAt).getTime() >= since).length,
    byStatus: Object.keys(CONTACT_STATUS_META).map((status) => ({
      status,
      label: CONTACT_STATUS_META[status].label,
      value: contacts.filter((contact) => contact.status === status).length,
      fill: CONTACT_STATUS_COLORS[status],
    })),
  }
}

/** One entry per stage: total value and deal count. */
export function getPipelineByStage(deals) {
  const groups = groupDealsByStage(deals)
  return DEAL_STAGE_ORDER.map((stage) => ({
    stage,
    label: DEAL_STAGE_META[stage].label,
    value: sumDealValues(groups[stage]),
    count: groups[stage].length,
    fill: STAGE_COLORS[stage],
  }))
}

/**
 * Won revenue for the last `months` calendar months, oldest first. Empty months stay in the
 * series with 0, so the chart has no gaps.
 * The mock has no `closedAt`, so a won deal's `updatedAt` stands in for "when it was won".
 */
export function getMonthlyWonRevenue(deals, months = 6) {
  const now = new Date()
  const buckets = Array.from({ length: months }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (months - 1 - index), 1)
    return { key: monthKey(date), label: MONTH_LABEL.format(date), revenue: 0, count: 0 }
  })
  const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]))

  for (const deal of deals) {
    if (deal.stage !== DEAL_STAGES.WON) continue
    const bucket = byKey.get(monthKey(new Date(deal.updatedAt)))
    if (bucket) {
      bucket.revenue += Number(deal.value) || 0
      bucket.count += 1
    }
  }
  return buckets
}

/** Counts for the stat card and the priority chart (open tasks only). */
export function getTaskStats(tasks) {
  const open = tasks.filter((task) => task.status !== TASK_STATUS.DONE)
  const bucketOf = (task) => getDueBucket(task)

  return {
    openCount: open.length,
    overdue: open.filter((task) => bucketOf(task) === DUE_BUCKETS.OVERDUE).length,
    today: open.filter((task) => bucketOf(task) === DUE_BUCKETS.TODAY).length,
    byPriority: [TASK_PRIORITY.HIGH, TASK_PRIORITY.MEDIUM, TASK_PRIORITY.LOW].map((priority) => ({
      priority,
      label: TASK_PRIORITY_META[priority].label,
      value: open.filter((task) => task.priority === priority).length,
      fill: PRIORITY_COLORS[priority],
    })),
  }
}

/** Overdue and due-today tasks, oldest due date first (so overdue naturally precedes today). */
export function getFocusTasks(tasks) {
  return tasks
    .filter((task) => {
      const bucket = getDueBucket(task)
      return bucket === DUE_BUCKETS.OVERDUE || bucket === DUE_BUCKETS.TODAY
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
}

const TYPE_LABEL = { contact: 'Contact', deal: 'Deal', task: 'Task' }

function getVerb(type, record) {
  if (type === 'task' && record.status === TASK_STATUS.DONE) return 'completed'
  return record.updatedAt === record.createdAt ? 'added' : 'updated'
}

/** A merged, newest-first feed across contacts, deals and tasks. */
export function getRecentActivity({ contacts, deals, tasks }, limit = 8) {
  const entries = [
    ...contacts.map((record) => ({
      type: 'contact',
      record,
      title: record.name,
      detail: record.company || record.email,
    })),
    ...deals.map((record) => ({
      type: 'deal',
      record,
      title: record.title,
      detail: `${DEAL_STAGE_META[record.stage]?.label ?? record.stage} \u00b7 ${formatCurrency(record.value)}`,
    })),
    ...tasks.map((record) => ({
      type: 'task',
      record,
      title: record.title,
      detail: `${TASK_PRIORITY_META[record.priority]?.label ?? record.priority} priority`,
    })),
  ]

  return entries
    .map(({ type, record, title, detail }) => ({
      id: `${type}-${record.id}`,
      type,
      label: `${TYPE_LABEL[type]} ${getVerb(type, record)}`,
      title,
      detail,
      at: record.updatedAt,
    }))
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, limit)
}