import { Link } from 'react-router-dom'
import { Skeleton } from '@/components/ui'
import { cn } from '@/utils/cn'

/** Full class strings only, so Tailwind can find them. */
const TONES = {
  brand: 'bg-brand-50 text-brand-600',
  success: 'bg-emerald-50 text-emerald-600',
  warning: 'bg-amber-50 text-amber-600',
  danger: 'bg-red-50 text-red-600',
}

const CARD_CLASS = 'block rounded-xl border border-slate-200 bg-white p-5 shadow-sm'

export default function StatCard({ label, value, hint, icon: Icon, tone = 'brand', to, query }) {
  // Error state is NOT a link: a retry <button> must not be nested inside an <a>
  if (query.isError) {
    return (
      <div role="alert" className={CARD_CLASS}>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 text-sm font-medium text-red-600">Couldn&apos;t load</p>
        <button
          type="button"
          onClick={() => query.refetch()}
          className="mt-2 text-xs font-medium text-brand-600 hover:underline"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <Link
      to={to}
      className={cn(
        CARD_CLASS,
        'transition hover:border-slate-300 hover:shadow focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-slate-500">{label}</p>
          {query.isPending ? (
            <>
              <Skeleton className="mt-2 h-8 w-24" />
              <Skeleton className="mt-2 h-3 w-32" />
            </>
          ) : (
            <>
              <p className="mt-1 truncate text-2xl font-bold text-slate-900">{value}</p>
              <p className="mt-1 text-xs text-slate-500">{hint}</p>
            </>
          )}
        </div>
        <span className={cn('shrink-0 rounded-lg p-2', TONES[tone])}>
          <Icon size={20} aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}