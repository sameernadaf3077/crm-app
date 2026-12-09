import useAuth from './useAuth'

/**
 * Renders children only if the user is allowed.
 *   <Can permission="contact:delete"><DeleteButton /></Can>
 *   <Can roles={['admin']} fallback={<p>Admins only</p>}>...</Can>
 */
export default function Can({ permission, roles, fallback = null, children }) {
  const { can, hasRole } = useAuth()
  const allowed = permission ? can(permission) : hasRole(roles)
  return allowed ? children : fallback
}