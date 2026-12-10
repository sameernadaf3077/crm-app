import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompactCurrency } from '@/utils/DashboardFormatters'
import { formatCurrency } from '@/utils/formatters'
import { AXIS_PROPS, CHART_ANIMATE, CHART_COLORS, TOOLTIP_STYLE } from './ChartTheme'
import DashboardCard from './DashboardCard'

export default function PipelineChart({ data, query }) {
  const dealCount = data.reduce((sum, stage) => sum + stage.count, 0)
  const summary = data.map((stage) => `${stage.label}: ${formatCurrency(stage.value)}`).join(', ')

  return (
    <DashboardCard
      title="Pipeline by stage"
      description="Total deal value in each stage"
      queries={[query]}
      isEmpty={dealCount === 0}
      emptyText="No deals yet. Create one on the Deals page."
      className="lg:col-span-2"
    >
      <div role="img" aria-label={`Pipeline value by stage. ${summary}`} className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
            <XAxis dataKey="label" {...AXIS_PROPS} />
            <YAxis {...AXIS_PROPS} width={64} tickFormatter={formatCompactCurrency} />
            <Tooltip
              cursor={{ fill: CHART_COLORS.cursor }}
              contentStyle={TOOLTIP_STYLE}
              formatter={(value, _name, item) => [formatCurrency(value), `${item.payload.count} deals`]}
            />
            {/* Each data entry carries its own `fill` (stage color). The prop is the fallback. */}
            <Bar
              dataKey="value"
              fill={CHART_COLORS.brand}
              radius={[6, 6, 0, 0]}
              maxBarSize={56}
              isAnimationActive={CHART_ANIMATE}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </DashboardCard>
  )
}