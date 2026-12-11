import { lazy, Suspense } from 'react'
import { AlertCircle, Briefcase, RefreshCw, Trophy, Users } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { Button, Skeleton } from '@/components/ui'
import useAuth from '@/features/auth/useAuth'
import FocusTasks from '@/features/dashboard/FocusTasks'
import RecentActivity from '@/features/dashboard/RecentActivity'
import StatCard from '@/features/dashboard/StatCard'
import useDashboardData from '@/features/dashboard/UseDashboardData'
import { useToggleTask } from '@/features/tasks/UseTaskMutations'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { cn } from '@/utils/cn'
import { ROUTES, TASK_STATUS } from '@/utils/constants'
import { formatCurrency } from '@/utils/formatters'

/**
 * The four chart components are the only importers of Recharts (the biggest dependency).
 * Loading them lazily lets the stat cards and task lists appear first.
 */
const PipelineChart = lazy(() => import('@/features/dashboard/PipelineChart'))
const ContactStatusChart = lazy(() => import('@/features/dashboard/ContactStatusChart'))
const RevenueChart = lazy(() => import('@/features/dashboard/RevenueChart'))
const TaskPriorityChart = lazy(() => import('@/features/dashboard/TaskPriorityChart'))

/** Same footprint as a chart card, so the layout doesn't jump when the chart arrives. */
function ChartSlot({ className, children }) {
  return (
    <Suspense fallback={<Skeleton className={cn('h-[23rem] w-full', className)} />}>
      {children}
    </Suspense>
  )
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function DashboardPage() {
  useDocumentTitle('Dashboard')

  const { user, can } = useAuth()
  const data = useDashboardData()
  const toggleMutation = useToggleTask()

  const firstName = user?.name?.split(' ')[0] ?? ''
  const { contactStats, dealSummary, taskStats } = data

  const handleComplete = (task) =>
    toggleMutation.mutate({ id: task.id, status: TASK_STATUS.DONE })

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${getGreeting()}${firstName ? `, ${firstName}` : ''}`}
        description="Here's what's happening in your pipeline today."
        actions={
          <Button
            variant="secondary"
            leftIcon={RefreshCw}
            isLoading={data.isFetching}
            onClick={data.refetchAll}
          >
            Refresh
          </Button>
        }
      />

      {/* Row 1: headline numbers */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Contacts"
          value={contactStats.total}
          hint={`${contactStats.recent} added in the last 30 days`}
          icon={Users}
          to={ROUTES.CONTACTS}
          query={data.contactsQuery}
        />
        <StatCard
          label="Open pipeline"
          value={formatCurrency(dealSummary.openValue)}
          hint={`${dealSummary.openCount} open deals`}
          icon={Briefcase}
          to={ROUTES.DEALS}
          query={data.dealsQuery}
        />
        <StatCard
          label="Won revenue"
          value={formatCurrency(dealSummary.wonValue)}
          hint={`${dealSummary.wonCount} won \u00b7 win rate ${
            dealSummary.winRate === null ? '-' : `${dealSummary.winRate}%`
          }`}
          icon={Trophy}
          tone="success"
          to={ROUTES.DEALS}
          query={data.dealsQuery}
        />
        <StatCard
          label="Overdue tasks"
          value={taskStats.overdue}
          hint={`${taskStats.today} due today`}
          icon={AlertCircle}
          tone={taskStats.overdue > 0 ? 'danger' : 'success'}
          to={ROUTES.TASKS}
          query={data.tasksQuery}
        />
      </div>

      {/* Row 2: pipeline + contacts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <ChartSlot className="lg:col-span-2">
          <PipelineChart data={data.pipeline} query={data.dealsQuery} />
        </ChartSlot>
        <ChartSlot>
          <ContactStatusChart
            data={contactStats.byStatus}
            total={contactStats.total}
            query={data.contactsQuery}
          />
        </ChartSlot>
      </div>

      {/* Row 3: revenue + task priorities */}
      <div className="grid gap-6 lg:grid-cols-3">
        <ChartSlot className="lg:col-span-2">
          <RevenueChart data={data.revenue} query={data.dealsQuery} />
        </ChartSlot>
        <ChartSlot>
          <TaskPriorityChart
            data={taskStats.byPriority}
            openCount={taskStats.openCount}
            query={data.tasksQuery}
          />
        </ChartSlot>
      </div>

      {/* Row 4: what to do now + what happened */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FocusTasks
          tasks={data.focusTasks}
          query={data.tasksQuery}
          contactsById={data.contactsById}
          canUpdate={can('task:update')}
          onComplete={handleComplete}
        />
        <RecentActivity
          items={data.activity}
          queries={[data.contactsQuery, data.dealsQuery, data.tasksQuery]}
        />
      </div>
    </div>
  )
}