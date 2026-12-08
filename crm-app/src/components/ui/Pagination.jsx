import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utils/cn'
import Button from './Button'

/** [1, 'start-ellipsis', 4, 5, 6, 'end-ellipsis', 12]. Always shows first, last and neighbours. */
function getPageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)

  const items = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) items.push('start-ellipsis')
  for (let page = start; page <= end; page += 1) items.push(page)
  if (end < total - 1) items.push('end-ellipsis')
  items.push(total)

  return items
}

export default function Pagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  disabled = false,
  itemLabel = 'results',
}) {
  if (!total) return null

  const from = (page - 1) * limit + 1
  const to = Math.min(page * limit, total)

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row"
    >
      <p className="text-sm text-slate-500">
        Showing{' '}
        <span className="font-medium text-slate-700">
          {from}-{to}
        </span>{' '}
        of <span className="font-medium text-slate-700">{total}</span> {itemLabel}
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <Button
            variant="secondary"
            size="sm"
            aria-label="Previous page"
            disabled={disabled || page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </Button>

          {/* Full page list on tablet and up, compact text on phones */}
          <span className="px-2 text-sm text-slate-600 sm:hidden">
            Page {page} of {totalPages}
          </span>
          <div className="hidden items-center gap-1 sm:flex">
            {getPageItems(page, totalPages).map((item) =>
              typeof item === 'string' ? (
                <span key={item} className="px-1 text-slate-400" aria-hidden="true">
                  ...
                </span>
              ) : (
                <Button
                  key={item}
                  size="sm"
                  variant={item === page ? 'primary' : 'ghost'}
                  aria-label={`Page ${item}`}
                  aria-current={item === page ? 'page' : undefined}
                  disabled={disabled}
                  className={cn('min-w-8 px-2')}
                  onClick={() => onPageChange(item)}
                >
                  {item}
                </Button>
              ),
            )}
          </div>

          <Button
            variant="secondary"
            size="sm"
            aria-label="Next page"
            disabled={disabled || page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </Button>
        </div>
      )}
    </nav>
  )
}