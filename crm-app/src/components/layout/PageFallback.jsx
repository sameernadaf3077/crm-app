import { Skeleton } from '@/components/ui'

/** Shown inside the layout while a lazy page chunk downloads. Sidebar and header stay put. */
export default function PageFallback() {
  return (
    <div role="status" aria-busy="true" className="space-y-4">
      <span className="sr-only">Loading page</span>
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-80 max-w-full" />
      <Skeleton className="mt-6 h-72 w-full" />
    </div>
  )
}