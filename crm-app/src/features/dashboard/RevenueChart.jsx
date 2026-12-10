import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompactCurrency } from '@/utils/DashboardFormatters'
import { formatCurrency } from '@/utils/formatters'
import { AXIS_PROPS, CHART_ANIMATE, CHART_COLORS, TOOLTIP_STYLE } from './ChartTheme'
import DashboardCard from './DashboardCard'

export default function RevenueChart({ data, query }) {
  const totalRevenue = data.reduce((sum, month) => sum + month.revenue, 0)
  const summary = data.map((month) => `${month.label}: ${formatCurrency(month.revenue)}`).join(', ')

  return (
    <DashboardCard
      title="Won revenue"
      description="Last 6 months, by when the deal was marked won"
      queries={[query]}
      isEmpty={totalRevenue === 0}
      emptyText="No won deals in the last 6 months. Move a deal to Won to see revenue here."
      className="lg:col-span-2"
    >
      <div role="img" aria-label={`Won revenue per month. ${summary}`} className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_COLORS.brand} stopOpacity={0.3} />
                <stop offset="95%" stopColor={CHART_COLORS.brand} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
            <XAxis dataKey="label" {...AXIS_PROPS} />
            <YAxis {...AXIS_PROPS} width={64} tickFormatter={formatCompactCurrency} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value, _name, item) => [formatCurrency(value), `${item.payload.count} won`]}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke={CHART_COLORS.brand}
              strokeWidth={2}
              fill="url(#revenueFill)"
              isAnimationActive={CHART_ANIMATE}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </DashboardCard>
  )
}