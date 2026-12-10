import { Briefcase, CheckSquare, History, Users } from 'lucide-react'
import { formatRelativeTime } from '@/utils/DashboardFormatters'
import DashboardCard from './DashboardCard'

/** Full class strings only, so Tailwind can find them. */
const TYPE_STYLES = {
  contact: { icon: Users, className: 'bg-brand-50 text-brand-600' },
  deal: { icon: Briefcase, className: 'bg-amber-50 text-amber-600' },
  task: { icon: CheckSquare, className: 'bg-emerald-50 text-emerald-600' },
}

export default function RecentActivity({ items, queries }) {
  return (
    <DashboardCard
      title="Recent activity"
      description="Latest changes across contacts, deals and tasks"
      queries={queries}
      isEmpty={items.length === 0}
      emptyIcon={History}
      emptyText="Activity will show up here as you work."
    >
      <ul className="-my-2 divide-y divide-slate-100">
        {items.map((item) => {
          const { icon: Icon, className } = TYPE_STYLES[item.type]
          return (
            <li key={item.id} className="flex items-start gap-3 py-3">
              <span className={`mt-0.5 shrink-0 rounded-full p-1.5 ${className}`}>
                <Icon size={14} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{item.title}</p>
                <p className="truncate text-xs text-slate-500">
                  {item.label} &middot; {item.detail}
                </p>
              </div>
              <time dateTime={item.at} className="shrink-0 text-xs text-slate-400">
                {formatRelativeTime(item.at)}
              </time>
            </li>
          )
        })}
      </ul>
    </DashboardCard>
  )
}