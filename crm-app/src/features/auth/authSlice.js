import { createSlice } from '@reduxjs/toolkit'
import { loadSession } from './authStorage'

// Rehydrate once at startup. Invalid or missing data safely becomes "logged out".
const session = loadSession()

const initialState = {
  user: session?.user ?? null,
  token: session?.token ?? null,
  remember: session?.remember ?? false,
}

/**
 * Reducers stay pure. Persistence and cache clearing happen in app/setupAuth.js,
 * which watches this slice, so they run no matter what triggers a login or logout.
 */
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, action) {
      const { user, token, remember } = action.payload
      state.user = user
      state.token = token
      state.remember = Boolean(remember)
    },
    logout(state) {
      state.user = null
      state.token = null
      state.remember = false
    },
  },
})

export const { loginSuccess, logout } = authSlice.actions

// Selectors live next to the slice so components never depend on the state shape
export const selectCurrentUser = (state) => state.auth.user
export const selectToken = (state) => state.auth.token
export const selectIsAuthenticated = (state) => Boolean(state.auth.token && state.auth.user)

export default authSlice.reducer