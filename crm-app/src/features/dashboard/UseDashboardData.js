import { useCallback, useMemo } from 'react'
import { useContacts } from '@/features/contacts/useContacts'
import { summarizeDeals } from '@/features/deals/DealStage'
import { useDeals } from '@/features/deals/useDeals'
import { useTasks } from '@/features/tasks/useTasks'
import {
  getContactStats,
  getFocusTasks,
  getMonthlyWonRevenue,
  getPipelineByStage,
  getRecentActivity,
  getTaskStats,
} from './DashboardStats'

/**
 * The dashboard has no endpoint of its own. It reads three list queries (the same cache entries
 * other pages use) and derives everything else. Each query is returned separately so every card
 * can show its own loading and error state.
 */
export default function useDashboardData() {
  // No page/limit -> the mock server returns every record
  const contactsQuery = useContacts({ sort: 'name', order: 'asc' })
  const dealsQuery = useDeals({})
  const tasksQuery = useTasks({})

  // Stable references: `?? []` would create a new array every render while loading
  const contacts = useMemo(() => contactsQuery.data?.data ?? [], [contactsQuery.data])
  const deals = useMemo(() => dealsQuery.data?.data ?? [], [dealsQuery.data])
  const tasks = useMemo(() => tasksQuery.data?.data ?? [], [tasksQuery.data])

  const contactStats = useMemo(() => getContactStats(contacts), [contacts])
  const dealSummary = useMemo(() => summarizeDeals(deals), [deals])
  const pipeline = useMemo(() => getPipelineByStage(deals), [deals])
  const revenue = useMemo(() => getMonthlyWonRevenue(deals), [deals])
  const taskStats = useMemo(() => getTaskStats(tasks), [tasks])
  const focusTasks = useMemo(() => getFocusTasks(tasks), [tasks])
  const activity = useMemo(
    () => getRecentActivity({ contacts, deals, tasks }),
    [contacts, deals, tasks],
  )
  const contactsById = useMemo(
    () => Object.fromEntries(contacts.map((contact) => [contact.id, contact])),
    [contacts],
  )

  const isFetching = contactsQuery.isFetching || dealsQuery.isFetching || tasksQuery.isFetching

  const refetchAll = useCallback(() => {
    contactsQuery.refetch()
    dealsQuery.refetch()
    tasksQuery.refetch()
  }, [contactsQuery, dealsQuery, tasksQuery])

  return {
    contactsQuery,
    dealsQuery,
    tasksQuery,
    contactStats,
    dealSummary,
    pipeline,
    revenue,
    taskStats,
    focusTasks,
    activity,
    contactsById,
    isFetching,
    refetchAll,
  }
}