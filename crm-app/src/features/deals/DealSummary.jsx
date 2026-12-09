import { useMemo } from 'react'
import { Card } from '@/components/ui'
import { formatCurrency } from '@/utils/formatters'
import { summarizeDeals } from './DealStage'

function Tile({ label, value, hint }) {
  return (
    <Card>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </Card>
  )
}

export default function DealSummary({ deals }) {
  const summary = useMemo(() => summarizeDeals(deals), [deals])

  return (
    <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Tile
        label="Open pipeline"
        value={formatCurrency(summary.openValue)}
        hint={`${summary.openCount} open deals`}
      />
      <Tile
        label="Won"
        value={formatCurrency(summary.wonValue)}
        hint={`${summary.wonCount} deals closed won`}
      />
      <Tile
        label="Win rate"
        value={summary.winRate === null ? '-' : `${summary.winRate}%`}
        hint="Won / (won + lost)"
      />
      <Tile label="Total deals" value={summary.totalCount} hint="Matching current filters" />
    </div>
  )
}