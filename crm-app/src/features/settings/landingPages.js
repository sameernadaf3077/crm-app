import { ROUTES } from '@/utils/constants'

/** Pages a user may choose as their "home" after signing in. */
export const LANDING_PAGES = [
  { label: 'Dashboard', value: ROUTES.DASHBOARD },
  { label: 'Contacts', value: ROUTES.CONTACTS },
  { label: 'Deals', value: ROUTES.DEALS },
  { label: 'Tasks', value: ROUTES.TASKS },
]

export const DEFAULT_LANDING = ROUTES.DASHBOARD

/** Stored value -> a route that is guaranteed to exist. */
export function resolveLanding(value) {
  return LANDING_PAGES.some((page) => page.value === value) ? value : DEFAULT_LANDING
}