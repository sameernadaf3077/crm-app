import { TASK_PRIORITY, TASK_STATUS } from '@/utils/constants'

/** Display config. Badge variants come from Day 2's Badge component. */
export const TASK_STATUS_META = {
  [TASK_STATUS.TODO]: { label: 'To do', variant: 'neutral' },
  [TASK_STATUS.IN_PROGRESS]: { label: 'In progress', variant: 'brand' },
  [TASK_STATUS.DONE]: { label: 'Done', variant: 'success' },
}

export const TASK_PRIORITY_META = {
  [TASK_PRIORITY.LOW]: { label: 'Low', variant: 'neutral' },
  [TASK_PRIORITY.MEDIUM]: { label: 'Medium', variant: 'warning' },
  [TASK_PRIORITY.HIGH]: { label: 'High', variant: 'danger' },
}