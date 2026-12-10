import { CONTACT_STATUS, DEAL_STAGES, TASK_PRIORITY } from '@/utils/constants'

/**
 * SVG attributes can't use Tailwind classes, so chart colors are plain hex values.
 * They mirror the palette used in the rest of the app.
 */
export const CHART_COLORS = {
  brand: '#4f46e5',
  grid: '#e2e8f0',
  cursor: '#f1f5f9',
}

export const STAGE_COLORS = {
  [DEAL_STAGES.LEAD]: '#94a3b8',
  [DEAL_STAGES.QUALIFIED]: '#6366f1',
  [DEAL_STAGES.PROPOSAL]: '#f59e0b',
  [DEAL_STAGES.WON]: '#10b981',
  [DEAL_STAGES.LOST]: '#ef4444',
}

export const CONTACT_STATUS_COLORS = {
  [CONTACT_STATUS.LEAD]: '#6366f1',
  [CONTACT_STATUS.ACTIVE]: '#10b981',
  [CONTACT_STATUS.INACTIVE]: '#94a3b8',
}

export const PRIORITY_COLORS = {
  [TASK_PRIORITY.HIGH]: '#ef4444',
  [TASK_PRIORITY.MEDIUM]: '#f59e0b',
  [TASK_PRIORITY.LOW]: '#94a3b8',
}

/** Spread onto <XAxis> / <YAxis> for a consistent, quiet look. */
export const AXIS_PROPS = {
  tick: { fill: '#64748b', fontSize: 12 },
  tickLine: false,
  axisLine: false,
}

export const TOOLTIP_STYLE = {
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  fontSize: 12,
  boxShadow: '0 4px 12px rgb(15 23 42 / 0.08)',
}

/** Turn chart animation off for people who asked their OS for reduced motion. */
export const CHART_ANIMATE = !(
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
)