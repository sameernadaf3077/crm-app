import { CONTACT_STATUS } from '@/utils/constants'

/** How each contact status is displayed. Badge variants come from Day 2's Badge component. */
export const CONTACT_STATUS_META = {
  [CONTACT_STATUS.LEAD]: { label: 'Lead', variant: 'brand' },
  [CONTACT_STATUS.ACTIVE]: { label: 'Active', variant: 'success' },
  [CONTACT_STATUS.INACTIVE]: { label: 'Inactive', variant: 'neutral' },
}