import { cn } from '@/utils/cn'

export default function Card({
  title,
  description,
  action,
  padded = true,
  className,
  children,
}) {
  const hasHeader = title || description || action

  return (
    <section className={cn('rounded-xl border border-slate-200 bg-white shadow-sm', className)}>
      {hasHeader && (
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            {title && <h2 className="text-base font-semibold text-slate-900">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={cn(padded && 'p-5')}>{children}</div>
    </section>
  )
}