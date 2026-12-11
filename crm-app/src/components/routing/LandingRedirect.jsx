import { Navigate } from 'react-router-dom'
import { DEFAULT_LANDING, resolveLanding } from '@/features/settings/landingPages'
import useLocalStorage from '@/hooks/useLocalStorage'
import { STORAGE_KEYS } from '@/utils/constants'

/** The index route ("/"): sends the user to the home page they chose in Settings. */
export default function LandingRedirect() {
  const [landing] = useLocalStorage(STORAGE_KEYS.LANDING_PAGE, DEFAULT_LANDING)
  return <Navigate to={resolveLanding(landing)} replace />
}