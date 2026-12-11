import { toast } from 'sonner'
import { queryClient } from '@/app/queryClient'
import { store } from '@/app/store'
import { clearSession, saveSession } from '@/features/auth/authStorage'
import { logout, selectIsAuthenticated, selectToken } from '@/features/auth/authSlice'
import { configureApiAuth } from '@/services/apiClient'
import { STORAGE_KEYS } from '@/utils/constants'

/**
 * Connects auth state to the rest of the app. Imported once from main.jsx.
 *  1. Axios reads the token from the store (without importing the store itself).
 *  2. Any 401 logs the user out.
 *  3. Every change to state.auth is persisted, and logout clears storage and the query cache.
 *  4. Signing out in another tab signs out this tab too.
 */
configureApiAuth({
  getToken: () => selectToken(store.getState()),
  onUnauthorized: () => {
    // Several parallel requests can all return 401: react only once
    if (!selectIsAuthenticated(store.getState())) return
    store.dispatch(logout())
    toast.error('Your session has expired. Please sign in again.')
  },
})

let previousAuth = store.getState().auth

store.subscribe(() => {
  const auth = store.getState().auth
  if (auth === previousAuth) return // unrelated action (e.g. sidebar toggle): skip
  previousAuth = auth

  if (auth.token && auth.user) {
    saveSession({ user: auth.user, token: auth.token }, auth.remember)
  } else {
    clearSession()
    queryClient.clear() // never leak one user's cached data to the next login
  }
})

/**
 * Cross-tab logout. The browser fires "storage" ONLY in the other tabs, never in the one that
 * made the change, so there is no feedback loop. Only sessions kept in localStorage
 * ("Remember me") are shared between tabs; a sessionStorage session belongs to its own tab.
 */
window.addEventListener('storage', (event) => {
  try {
    if (event.storageArea !== localStorage) return
    if (event.key !== null && event.key !== STORAGE_KEYS.SESSION) return // null = storage.clear()

    const { remember } = store.getState().auth
    if (!selectIsAuthenticated(store.getState()) || !remember) return
    if (localStorage.getItem(STORAGE_KEYS.SESSION)) return // still there: nothing was signed out

    store.dispatch(logout())
    toast.info('You were signed out in another tab.')
  } catch {
    // Storage blocked: cross-tab sync is simply unavailable
  }
})