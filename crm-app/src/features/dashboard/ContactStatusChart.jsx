import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { CHART_ANIMATE, TOOLTIP_STYLE } from './ChartTheme'
import DashboardCard from './DashboardCard'

export default function ContactStatusChart({ data, total, query }) {
  const visible = data.filter((entry) => entry.value > 0) // zero-size slices only add noise
  const summary = data.map((entry) => `${entry.label}: ${entry.value}`).join(', ')

  return (
    <DashboardCard
      title="Contacts by status"
      description={`${total} contacts in total`}
      queries={[query]}
      isEmpty={total === 0}
      emptyText="No contacts yet. Add one on the Contacts page."
    >
      <div className="flex flex-col items-center gap-4">
        <div role="img" aria-label={`Contacts by status. ${summary}`} className="h-44 w-44">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={visible}
                dataKey="value"
                nameKey="label"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                stroke="none"
                isAnimationActive={CHART_ANIMATE}
              >
                {/* Explicit cells: the most reliable way to color each slice across Recharts versions */}
                {visible.map((entry) => (
                  <Cell key={entry.status} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* A real HTML legend: readable by screen readers and always shows zero counts */}
        <ul className="w-full space-y-2 text-sm">
          {data.map((entry) => (
            <li key={entry.status} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-slate-600">
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: entry.fill }}
                />
                {entry.label}
              </span>
              <span className="font-medium text-slate-900">
                {entry.value}
                <span className="ml-1.5 text-xs font-normal text-slate-400">
                  {total === 0 ? 0 : Math.round((entry.value / total) * 100)}%
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </DashboardCard>
  )
}