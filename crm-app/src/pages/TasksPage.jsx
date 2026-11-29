import { CheckSquare } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/ui'
import useDocumentTitle from '@/hooks/useDocumentTitle'

export default function TasksPage() {
  useDocumentTitle('Tasks')

  return (
    <>
      <PageHeader title="Tasks" description="Follow-ups and to-dos linked to your contacts." />
      <EmptyState
        icon={CheckSquare}
        title="Tasks coming on Day 8"
        description="Task lists with due dates and statuses will live here."
      />
    </>
  )
}