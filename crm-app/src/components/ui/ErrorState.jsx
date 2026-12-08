import { AlertTriangle, RefreshCw } from 'lucide-react'
import { cn } from '@/utils/cn'
import Button from './Button'

/** Shown when a query fails. Pass `onRetry` (usually `refetch`) to show a Retry button. */
export default function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center gap-3 rounded-xl bg-red-50 px-6 py-12 text-center',
        className,
      )}
    >
      <AlertTriangle className="text-red-600" size={28} aria-hidden="true" />
      <div>
        <p className="text-base font-semibold text-red-800">{title}</p>
        {message && <p className="mt-1 text-sm text-red-700">{message}</p>}
      </div>
      {onRetry && (
        <Button variant="secondary" leftIcon={RefreshCw} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}