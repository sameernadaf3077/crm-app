import { DEAL_STAGES, DEAL_STAGE_LABELS } from '@/utils/constants'

/** Column order on the board. Object.values keeps the insertion order from constants.js. */
export const DEAL_STAGE_ORDER = Object.values(DEAL_STAGES)

/** Stages where a deal is still being worked on. */
export const OPEN_STAGES = [DEAL_STAGES.LEAD, DEAL_STAGES.QUALIFIED, DEAL_STAGES.PROPOSAL]

/** Display config per stage. Full class strings only, so Tailwind can find them. */
export const DEAL_STAGE_META = {
  [DEAL_STAGES.LEAD]: {
    label: DEAL_STAGE_LABELS[DEAL_STAGES.LEAD],
    dot: 'bg-slate-400',
    accent: 'border-t-slate-400',
  },
  [DEAL_STAGES.QUALIFIED]: {
    label: DEAL_STAGE_LABELS[DEAL_STAGES.QUALIFIED],
    dot: 'bg-brand-500',
    accent: 'border-t-brand-500',
  },
  [DEAL_STAGES.PROPOSAL]: {
    label: DEAL_STAGE_LABELS[DEAL_STAGES.PROPOSAL],
    dot: 'bg-amber-500',
    accent: 'border-t-amber-500',
  },
  [DEAL_STAGES.WON]: {
    label: DEAL_STAGE_LABELS[DEAL_STAGES.WON],
    dot: 'bg-emerald-500',
    accent: 'border-t-emerald-500',
  },
  [DEAL_STAGES.LOST]: {
    label: DEAL_STAGE_LABELS[DEAL_STAGES.LOST],
    dot: 'bg-red-500',
    accent: 'border-t-red-500',
  },
}

/** { lead: [...], qualified: [...], ... }. Every stage exists, even when empty. */
export function groupDealsByStage(deals) {
  const groups = Object.fromEntries(DEAL_STAGE_ORDER.map((stage) => [stage, []]))
  for (const deal of deals) {
    if (groups[deal.stage]) groups[deal.stage].push(deal)
  }
  return groups
}

export function sumDealValues(deals) {
  return deals.reduce((sum, deal) => sum + (Number(deal.value) || 0), 0)
}

/** Overdue = still open AND the expected close date is before today. */
export function isDealOverdue(deal) {
  if (!deal.expectedCloseDate || !OPEN_STAGES.includes(deal.stage)) return false
  const closeDate = new Date(deal.expectedCloseDate)
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  return closeDate < startOfToday
}

/** Numbers for the summary tiles. Always derived, never stored. */
export function summarizeDeals(deals) {
  const groups = groupDealsByStage(deals)
  const openDeals = OPEN_STAGES.flatMap((stage) => groups[stage])
  const wonDeals = groups[DEAL_STAGES.WON]
  const closedCount = wonDeals.length + groups[DEAL_STAGES.LOST].length

  return {
    totalCount: deals.length,
    openCount: openDeals.length,
    openValue: sumDealValues(openDeals),
    wonCount: wonDeals.length,
    wonValue: sumDealValues(wonDeals),
    winRate: closedCount === 0 ? null : Math.round((wonDeals.length / closedCount) * 100),
  }
}