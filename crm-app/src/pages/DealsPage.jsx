import { Briefcase } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/ui'
import useDocumentTitle from '@/hooks/useDocumentTitle'

export default function DealsPage() {
  useDocumentTitle('Deals')

  return (
    <>
      <PageHeader title="Deals" description="Track opportunities through your pipeline." />
      <EmptyState
        icon={Briefcase}
        title="Pipeline coming on Day 7"
        description="A Kanban board with stages will live here."
      />
    </>
  )
}