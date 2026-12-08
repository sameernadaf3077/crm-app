import { cn } from '@/utils/cn'

/** Grey pulsing placeholder. Size it with className, e.g. <Skeleton className="h-4 w-32" />. */
export default function Skeleton({ className }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-slate-200', className)} />
}