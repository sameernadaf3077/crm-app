import { configureStore } from '@reduxjs/toolkit'
import authReducer from '@/features/auth/authSlice'
import uiReducer from '@/features/ui/uiSlice'

/**
 * Redux holds CLIENT state only (UI, auth session).
 * Server data (contacts, deals, tasks) lives in TanStack Query.
 */
export const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
  },
})