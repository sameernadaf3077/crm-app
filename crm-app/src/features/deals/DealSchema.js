import { z } from 'zod'
import { DEAL_STAGES } from '@/utils/constants'
import { fromDateInputValue } from '@/utils/formatters'

/**
 * Number inputs always give strings, so `value` is validated as a string and converted
 * to a number in toDealPayload(). The server re-validates everything.
 */
export const dealSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title is too long'),
  contactId: z.string().min(1, 'Choose a contact'),
  value: z
    .string()
    .trim()
    .min(1, 'Value is required')
    .refine(
      (value) => Number.isFinite(Number(value)) && Number(value) >= 0,
      'Enter a valid amount (0 or more)',
    ),
  stage: z.enum(Object.values(DEAL_STAGES)),
  expectedCloseDate: z.string(),
})

export const DEAL_FORM_FIELDS = ['title', 'contactId', 'value', 'stage', 'expectedCloseDate']

export const EMPTY_DEAL = {
  title: '',
  contactId: '',
  value: '',
  stage: DEAL_STAGES.LEAD,
  expectedCloseDate: '',
}

/** Form values -> what the API expects. */
export function toDealPayload(values) {
  return {
    title: values.title,
    contactId: values.contactId,
    value: Number(values.value),
    stage: values.stage,
    expectedCloseDate: fromDateInputValue(values.expectedCloseDate),
  }
}