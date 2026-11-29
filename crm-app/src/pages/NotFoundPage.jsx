import { Link } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50">
      <p className="text-6xl font-bold text-indigo-600">404</p>
      <p className="text-slate-600">This page doesn&apos;t exist.</p>
      <Link to={ROUTES.DASHBOARD} className="text-sm font-medium text-indigo-600 underline">
        Back to dashboard
      </Link>
    </div>
  )
}