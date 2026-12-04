import { Outlet } from 'react-router-dom'
import useAuth from '@/features/auth/useAuth'
import ForbiddenPage from '@/pages/ForbiddenPage'

/**
 * Layout route: only the listed roles see the child routes. Everyone else gets a 403 page
 * rendered in place (the URL stays the same, and the sidebar and header remain).
 * @param {{ allowedRoles: string[] }} props
 */
export default function RoleRoute({ allowedRoles }) {
  const { hasRole } = useAuth()
  return hasRole(allowedRoles) ? <Outlet /> : <ForbiddenPage />
}