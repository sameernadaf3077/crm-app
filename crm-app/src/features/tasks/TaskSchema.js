import { z } from 'zod'
import { TASK_PRIORITY, TASK_STATUS } from '@/utils/constants'
import { fromDateInputValue } from '@/utils/formatters'

/**
 * Optional links use '' for "none" in the form. toTaskPayload() converts '' to null for the API.
 */
export const taskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Title is required')
      .min(2, 'Title must be at least 2 characters')
      .max(120, 'Title is too long'),
    description: z.string().trim().max(500, 'Keep the description under 500 characters'),
    contactId: z.string(),
    dealId: z.string(),
    dueDate: z.string(),
    priority: z.enum(Object.values(TASK_PRIORITY)),
    status: z.enum(Object.values(TASK_STATUS)),
  })
  // Cross-field rule: a deal link only makes sense together with a contact
  .refine((values) => !values.dealId || Boolean(values.contactId), {
    message: 'Choose a contact first',
    path: ['dealId'],
  })

export const TASK_FORM_FIELDS = [
  'title',
  'description',
  'contactId',
  'dealId',
  'dueDate',
  'priority',
  'status',
]

export const EMPTY_TASK = {
  title: '',
  description: '',
  contactId: '',
  dealId: '',
  dueDate: '',
  priority: TASK_PRIORITY.MEDIUM,
  status: TASK_STATUS.TODO,
}

/** Form values -> what the API expects. */
export function toTaskPayload(values) {
  return {
    title: values.title,
    description: values.description,
    contactId: values.contactId || null,
    dealId: values.dealId || null,
    dueDate: fromDateInputValue(values.dueDate),
    priority: values.priority,
    status: values.status,
  }
}