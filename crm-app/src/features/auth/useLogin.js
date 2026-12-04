import { useMutation } from '@tanstack/react-query'
import { useDispatch } from 'react-redux'
import { toast } from 'sonner'
import { authService } from '@/services/authService'
import { loginSuccess } from './authSlice'

/**
 * Login is a server call (mutation). Its RESULT is client state, so onSuccess dispatches to Redux.
 * Navigation is NOT done here: PublicOnlyRoute redirects as soon as the store says "authenticated".
 */
export function useLogin() {
  const dispatch = useDispatch()

  return useMutation({
    mutationFn: authService.login,
    onSuccess: ({ user, token }, { remember }) => {
      dispatch(loginSuccess({ user, token, remember }))
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`)
    },
  })
}