import { USER_ROLES } from '@/utils/constants'

const ALL_ROLES = [USER_ROLES.ADMIN, USER_ROLES.MANAGER, USER_ROLES.SALES]

/**
 * Who may do what. One place to change a rule.
 * Frontend checks only hide UI. The server must enforce the same rules.
 */
export const PERMISSIONS = {
  'contact:create': ALL_ROLES,
  'contact:update': ALL_ROLES,
  'contact:delete': [USER_ROLES.ADMIN, USER_ROLES.MANAGER],
  'deal:create': ALL_ROLES,
  'deal:update': ALL_ROLES, // includes moving a deal between stages
  'deal:delete': [USER_ROLES.ADMIN, USER_ROLES.MANAGER],
  'task:create': ALL_ROLES,
  'task:update': ALL_ROLES, // includes ticking a task done
  'task:delete': ALL_ROLES, // tasks are personal to-dos, so everyone may remove them
}

/**
 * True when no roles are required, or the user's role is in the allowed list.
 * @param {{ role?: string } | null} user
 * @param {string[]} [allowedRoles]
 */
export function hasRole(user, allowedRoles) {
  if (!allowedRoles || allowedRoles.length === 0) return true
  return Boolean(user) && allowedRoles.includes(user.role)
}

/**
 * True when the user's role holds the named permission. Unknown permissions are denied.
 * @param {{ role?: string } | null} user
 * @param {keyof typeof PERMISSIONS | string} permission
 */
export function can(user, permission) {
  const roles = PERMISSIONS[permission]
  if (!roles) return false
  return hasRole(user, roles)
}