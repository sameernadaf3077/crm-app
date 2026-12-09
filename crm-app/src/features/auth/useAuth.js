import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { can as userCan, hasRole as userHasRole } from '@/utils/permissions'
import { logout as logoutAction, selectCurrentUser } from './authSlice'

/** The one hook components use to read auth state. Hides Redux details. */
export function useAuth() {
  const dispatch = useDispatch()
  const user = useSelector(selectCurrentUser)

  const logout = useCallback(() => dispatch(logoutAction()), [dispatch])

  return {
    user,
    isAuthenticated: Boolean(user),
    role: user?.role ?? null,
    hasRole: (allowedRoles) => userHasRole(user, allowedRoles),
    can: (permission) => userCan(user, permission),
    logout,
  }
}

export default useAuth