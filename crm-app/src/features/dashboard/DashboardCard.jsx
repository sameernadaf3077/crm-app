import { Inbox } from 'lucide-react'
import { Card, ErrorState, Skeleton } from '@/components/ui'
import { cn } from '@/utils/cn'

/**
 * A Card that handles its own loading, error and empty states, based on the queries it
 * depends on. If one query fails, only the cards that use it show an error.
 *
 * @param {object} props
 * @param {Array<{ isPending: boolean, isError: boolean, error?: Error, refetch: Function }>} props.queries
 */
export default function DashboardCard({
  title,
  description,
  action,
  queries = [],
  isEmpty = false,
  emptyIcon: EmptyIcon = Inbox,
  emptyText = 'Nothing to show yet',
  skeletonClassName = 'h-64',
  className,
  children,
}) {
  const failed = queries.filter((query) => query.isError)
  const isPending = queries.some((query) => query.isPending)

  let body
  if (failed.length > 0) {
    body = (
      <ErrorState
        className="py-8"
        title="Couldn't load this section"
        message={failed[0].error?.message}
        onRetry={() => failed.forEach((query) => query.refetch())}
      />
    )
  } else if (isPending) {
    body = <Skeleton className={cn('w-full', skeletonClassName)} />
  } else if (isEmpty) {
    body = (
      <div className="flex h-48 flex-col items-center justify-center gap-2 text-center text-sm text-slate-500">
        <EmptyIcon size={28} className="text-slate-300" aria-hidden="true" />
        <p className="max-w-xs">{emptyText}</p>
      </div>
    )
  } else {
    body = children
  }

  return (
    <Card title={title} description={description} action={action} className={cn('min-w-0', className)}>
      {body}
    </Card>
  )
}