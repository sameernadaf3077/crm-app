import { Calendar } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { cn } from '@/utils/cn'
import { formatCurrency, formatDate } from '@/utils/formatters'
import DealCardMenu from './DealCardMenu'
import { isDealOverdue } from './DealStage'

export default function DealCard({
  deal,
  contact,
  isDragging,
  canUpdate,
  canDelete,
  onDragStart,
  onDragEnd,
  onMove,
  onEdit,
  onDelete,
}) {
  const overdue = isDealOverdue(deal)

  return (
    <article
      draggable={canUpdate}
      onDragStart={(event) => onDragStart(event, deal)}
      onDragEnd={onDragEnd}
      className={cn(
        'rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition',
        'hover:border-slate-300 hover:shadow',
        canUpdate && 'cursor-grab active:cursor-grabbing',
        isDragging && 'opacity-40',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 text-sm font-medium text-slate-900">{deal.title}</h3>
        <DealCardMenu
          deal={deal}
          canUpdate={canUpdate}
          canDelete={canDelete}
          onMove={onMove}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>

      <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
        <Avatar name={contact?.name} size="sm" className="size-6 text-[10px]" />
        <span className="truncate">{contact?.name ?? 'Unknown contact'}</span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900">{formatCurrency(deal.value)}</p>
        {deal.expectedCloseDate && (
          <p
            className={cn(
              'inline-flex items-center gap-1 text-xs',
              overdue ? 'font-medium text-red-600' : 'text-slate-500',
            )}
          >
            <Calendar size={12} aria-hidden="true" />
            {overdue && <span className="sr-only">Overdue: </span>}
            {formatDate(deal.expectedCloseDate)}
          </p>
        )}
      </div>
    </article>
  )
}