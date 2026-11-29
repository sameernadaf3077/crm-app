import { useRouteError, Link } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'

/** Catches render/loader errors inside a route so one broken page can't white-screen the app. */
export default function RouteErrorPage() {
  const error = useRouteError()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-bold text-red-600">Something went wrong</h1>
      <p className="max-w-md text-sm text-slate-600">
        {error?.statusText || error?.message || 'Unexpected error'}
      </p>
      <Link to={ROUTES.DASHBOARD} className="text-sm font-medium text-indigo-600 underline">
        Go to dashboard
      </Link>
    </div>
  )
}