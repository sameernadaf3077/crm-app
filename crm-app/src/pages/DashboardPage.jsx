import { BarChart3 } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/ui'
import useDocumentTitle from '@/hooks/useDocumentTitle'

export default function DashboardPage() {
  useDocumentTitle('Dashboard')

  return (
    <>
      <PageHeader title="Dashboard" description="Overview of your sales performance." />
      <EmptyState
        icon={BarChart3}
        title="Charts coming on Day 9"
        description="Stat cards and Recharts visualizations will live here."
      />
    </>
  )
}