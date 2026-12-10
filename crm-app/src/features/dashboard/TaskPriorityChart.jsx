import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AXIS_PROPS, CHART_ANIMATE, CHART_COLORS, TOOLTIP_STYLE } from './chartTheme'
import DashboardCard from './DashboardCard'

export default function TaskPriorityChart({ data, openCount, query }) {
  const summary = data.map((entry) => `${entry.label}: ${entry.value}`).join(', ')

  return (
    <DashboardCard
      title="Open tasks by priority"
      description={`${openCount} tasks still to do`}
      queries={[query]}
      isEmpty={openCount === 0}
      emptyText="No open tasks. Nice work!"
    >
      <div role="img" aria-label={`Open tasks by priority. ${summary}`} className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid horizontal={false} stroke={CHART_COLORS.grid} />
            <XAxis type="number" allowDecimals={false} {...AXIS_PROPS} />
            <YAxis type="category" dataKey="label" width={64} {...AXIS_PROPS} />
            <Tooltip
              cursor={{ fill: CHART_COLORS.cursor }}
              contentStyle={TOOLTIP_STYLE}
              formatter={(value) => [value, 'Open tasks']}
            />
            <Bar
              dataKey="value"
              radius={[0, 6, 6, 0]}
              maxBarSize={28}
              isAnimationActive={CHART_ANIMATE}
            >
              {data.map((entry) => (
                <Cell key={entry.priority} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </DashboardCard>
  )
}