import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectIsAuthenticated } from '@/features/auth/authSlice'
import { ROUTES } from '@/utils/constants'

/**
 * Wraps /login: logged-in users are sent onward, so they never see the login form again.
 * With no "came from" page, they go to "/", which redirects to their chosen landing page.
 */
export default function PublicOnlyRoute() {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const location = useLocation()

  if (isAuthenticated) {
    const from = location.state?.from
    const target = from ? `${from.pathname}${from.search ?? ''}` : ROUTES.ROOT
    return <Navigate to={target} replace />
  }
  return <Outlet />
}