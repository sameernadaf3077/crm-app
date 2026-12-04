/**
 * True when no roles are required, or the user's role is in the allowed list.
 * @param {{ role?: string } | null} user
 * @param {string[]} [allowedRoles]
 */
export function hasRole(user, allowedRoles) {
  if (!allowedRoles || allowedRoles.length === 0) return true
  return Boolean(user) && allowedRoles.includes(user.role)
}