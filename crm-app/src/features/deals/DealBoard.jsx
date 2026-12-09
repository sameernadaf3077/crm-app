import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { Badge, Skeleton } from '@/components/ui'
import useAuth from '@/features/auth/useAuth'
import { cn } from '@/utils/cn'
import { formatCurrency } from '@/utils/formatters'
import DealCard from './DealCard'
import { DEAL_STAGE_META, DEAL_STAGE_ORDER, groupDealsByStage, sumDealValues } from './DealStage'

function DealColumn({
  stage,
  deals,
  contactsById,
  draggingId,
  isOver,
  canCreate,
  canUpdate,
  canDelete,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
  onMove,
  onEdit,
  onDelete,
  onAdd,
}) {
  const meta = DEAL_STAGE_META[stage]

  return (
    <section
      aria-label={`${meta.label} stage`}
      onDragOver={(event) => onDragOver(event, stage)}
      onDragLeave={onDragLeave}
      onDrop={(event) => onDrop(event, stage)}
      className={cn(
        'flex w-72 shrink-0 flex-col rounded-xl border border-t-4 border-slate-200 bg-slate-100/70 transition-colors',
        meta.accent,
        isOver && 'bg-brand-50 ring-2 ring-brand-200',
      )}
    >
      <header className="flex items-start justify-between gap-2 px-3 pt-3 pb-2">
        <div>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className={cn('size-2.5 rounded-full', meta.dot)} />
            <h2 className="text-sm font-semibold text-slate-800">{meta.label}</h2>
            <Badge>{deals.length}</Badge>
          </div>
          <p className="mt-1 text-xs text-slate-500">{formatCurrency(sumDealValues(deals))}</p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => onAdd(stage)}
            aria-label={`Add deal to ${meta.label}`}
            className="rounded-md p-1 text-slate-500 hover:bg-white hover:text-slate-800"
          >
            <Plus size={16} aria-hidden="true" />
          </button>
        )}
      </header>

      <div className="flex min-h-24 flex-1 flex-col gap-2 p-2">
        {deals.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400">
            {isOver ? 'Drop here' : 'No deals'}
          </div>
        ) : (
          deals.map((deal) => (
            <DealCard
              key={deal.id}
              deal={deal}
              contact={contactsById[deal.contactId]}
              isDragging={draggingId === deal.id}
              canUpdate={canUpdate}
              canDelete={canDelete}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onMove={onMove}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </section>
  )
}

/**
 * Owns the drag state (which card, which column is hovered). Everything else
 * (data, mutations, modals) is handled by the page and passed in as props.
 */
export default function DealBoard({
  deals,
  stages,
  contactsById,
  isDimmed,
  onMove,
  onEdit,
  onDelete,
  onAdd,
}) {
  const { can } = useAuth()
  const canCreate = can('deal:create')
  const canUpdate = can('deal:update')
  const canDelete = can('deal:delete')

  const [draggingId, setDraggingId] = useState(null)
  const [overStage, setOverStage] = useState(null)

  const groups = useMemo(() => groupDealsByStage(deals), [deals])

  const resetDrag = () => {
    setDraggingId(null)
    setOverStage(null)
  }

  const handleDragStart = (event, deal) => {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', deal.id) // Firefox refuses to drag without this
    // Deferred: changing the dragged card in the same tick can break the drag in some browsers
    setTimeout(() => setDraggingId(deal.id), 0)
  }

  const handleDragOver = (event, stage) => {
    if (!draggingId) return // ignore drags that didn't start from a card (files, text, ...)
    event.preventDefault() // REQUIRED: without it the browser rejects the drop
    event.dataTransfer.dropEffect = 'move'
    setOverStage(stage) // setting the same value again is a no-op, so this is cheap
  }

  const handleDragLeave = (event) => {
    // dragleave also fires when moving onto a child element: only clear when truly leaving
    if (!event.currentTarget.contains(event.relatedTarget)) setOverStage(null)
  }

  const handleDrop = (event, stage) => {
    event.preventDefault()
    const id = event.dataTransfer.getData('text/plain') || draggingId
    resetDrag()
    if (id) onMove(id, stage)
  }

  return (
    <div
      className={cn(
        'flex items-start gap-4 overflow-x-auto pb-4 transition-opacity',
        isDimmed && 'opacity-60',
      )}
    >
      {stages.map((stage) => (
        <DealColumn
          key={stage}
          stage={stage}
          deals={groups[stage]}
          contactsById={contactsById}
          draggingId={draggingId}
          isOver={overStage === stage}
          canCreate={canCreate}
          canUpdate={canUpdate}
          canDelete={canDelete}
          onDragStart={handleDragStart}
          onDragEnd={resetDrag}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onMove={onMove}
          onEdit={onEdit}
          onDelete={onDelete}
          onAdd={onAdd}
        />
      ))}
    </div>
  )
}

/** Same footprint as the real board, so the layout doesn't jump when data arrives. */
export function DealBoardSkeleton() {
  return (
    <div className="flex items-start gap-4 overflow-x-auto pb-4" aria-busy="true">
      {DEAL_STAGE_ORDER.map((stage, columnIndex) => (
        <div
          key={stage}
          className="w-72 shrink-0 space-y-2 rounded-xl border border-slate-200 bg-slate-100/70 p-3"
        >
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-3 w-20" />
          {Array.from({ length: 3 - (columnIndex % 2) }, (_, cardIndex) => (
            <div key={cardIndex} className="space-y-2 rounded-lg bg-white p-3">
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}