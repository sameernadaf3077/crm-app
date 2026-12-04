import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { EmptyState } from '@/components/ui'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { ROUTES } from '@/utils/constants'

export default function ForbiddenPage() {
  useDocumentTitle('Access denied')

  return (
    <EmptyState
      icon={ShieldAlert}
      title="403 - Access denied"
      description="Your role doesn't have permission to view this page."
      action={
        <Link to={ROUTES.DASHBOARD} className="text-sm font-medium text-brand-600 underline">
          Back to dashboard
        </Link>
      }
    />
  )
}