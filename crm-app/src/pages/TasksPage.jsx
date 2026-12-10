import { useMemo, useState } from 'react'
import { ListChecks, Plus, SearchX } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { Button, ConfirmDialog, EmptyState, ErrorState } from '@/components/ui'
import Can from '@/features/auth/Can'
import { useContacts } from '@/features/contacts/useContacts'
import { useDeals } from '@/features/deals/useDeals'
import TaskFormModal from '@/features/tasks/TaskFormModal'
import TaskList, { TaskListSkeleton } from '@/features/tasks/TaskList'
import TasksToolbar from '@/features/tasks/TasksToolbar'
import { summarizeTasks } from '@/features/tasks/TaskGroups'
import { useDeleteTask, useToggleTask } from '@/features/tasks/UseTaskMutations'
import useTaskFilters from '@/features/tasks/UseTaskFilters'
import { useTasks } from '@/features/tasks/useTasks'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { TASK_STATUS } from '@/utils/constants'

function TaskProgress({ summary }) {
  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="font-medium text-slate-900">
          {summary.done} of {summary.total} tasks completed
        </p>
        <p className="text-slate-500">
          {summary.overdue > 0 && (
            <span className="font-medium text-red-600">{summary.overdue} overdue</span>
          )}
          {summary.overdue > 0 && summary.today > 0 && <span> &middot; </span>}
          {summary.today > 0 && (
            <span className="font-medium text-amber-600">{summary.today} due today</span>
          )}
          {summary.overdue === 0 && summary.today === 0 && <span>Nothing urgent</span>}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Completed tasks"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={summary.percent}
        className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"
      >
        <div
          style={{ width: `${summary.percent}%` }}
          className="h-full rounded-full bg-emerald-500 transition-all"
        />
      </div>
    </div>
  )
}

export default function TasksPage() {
  useDocumentTitle('Tasks')

  const { filters, searchInput, setSearchInput, setFilters, resetFilters, hasActiveFilters } =
    useTaskFilters()

  const [formState, setFormState] = useState({ isOpen: false, task: null, defaults: undefined })
  const [taskToDelete, setTaskToDelete] = useState(null)

  // No page/limit -> the mock server returns EVERY matching task (we group, not paginate)
  const tasksQuery = useTasks({
    search: filters.search,
    status: filters.status,
    priority: filters.priority,
    contactId: filters.contactId,
  })
  const { data, isPending, isError, error, isFetching, isPlaceholderData, refetch } = tasksQuery
  const tasks = useMemo(() => data?.data ?? [], [data])

  // Related data for names (same cache entries the forms use)
  const contactsQuery = useContacts({ sort: 'name', order: 'asc' })
  const contacts = useMemo(() => contactsQuery.data?.data ?? [], [contactsQuery.data])
  const contactsById = useMemo(
    () => Object.fromEntries(contacts.map((contact) => [contact.id, contact])),
    [contacts],
  )

  const dealsQuery = useDeals({})
  const dealsById = useMemo(
    () => Object.fromEntries((dealsQuery.data?.data ?? []).map((deal) => [deal.id, deal])),
    [dealsQuery.data],
  )

  const summary = useMemo(() => summarizeTasks(tasks), [tasks])

  const toggleMutation = useToggleTask()
  const deleteMutation = useDeleteTask()

  const handleToggle = (task) => {
    const status = task.status === TASK_STATUS.DONE ? TASK_STATUS.TODO : TASK_STATUS.DONE
    toggleMutation.mutate({ id: task.id, status })
  }

  const openCreate = () =>
    setFormState({
      isOpen: true,
      task: null,
      // If the list is filtered to one contact, new tasks default to that contact
      defaults: filters.contactId !== 'all' ? { contactId: filters.contactId } : undefined,
    })
  const openEdit = (task) => setFormState({ isOpen: true, task, defaults: undefined })
  const closeForm = () => setFormState((current) => ({ ...current, isOpen: false }))

  const confirmDelete = () => {
    if (!taskToDelete) return
    deleteMutation.mutate(taskToDelete.id) // optimistic: the row disappears now
    setTaskToDelete(null)
  }

  const showEmpty = !isPending && !isError && data?.meta.total === 0

  return (
    <>
      <PageHeader
        title="Tasks"
        description="Follow-ups and to-dos linked to your contacts and deals."
        actions={
          <Can permission="task:create">
            <Button leftIcon={Plus} onClick={openCreate}>
              Add task
            </Button>
          </Can>
        }
      />

      <TasksToolbar
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        status={filters.status}
        onStatusChange={(status) => setFilters({ status })}
        priority={filters.priority}
        onPriorityChange={(priority) => setFilters({ priority })}
        contactId={filters.contactId}
        onContactChange={(contactId) => setFilters({ contactId })}
        contacts={contacts}
        hasActiveFilters={hasActiveFilters}
        onReset={resetFilters}
        isFetching={isFetching && !isPending}
      />

      {isError ? (
        <ErrorState title="Couldn't load tasks" message={error.message} onRetry={() => refetch()} />
      ) : isPending ? (
        <TaskListSkeleton />
      ) : showEmpty ? (
        hasActiveFilters ? (
          <EmptyState
            icon={SearchX}
            title="No tasks match your filters"
            description="Try different filters or a different search term."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={ListChecks}
            title="No tasks yet"
            description="Add a task to keep track of your follow-ups."
            action={
              <Can permission="task:create">
                <Button onClick={openCreate}>Add task</Button>
              </Can>
            }
          />
        )
      ) : (
        <>
          <TaskProgress summary={summary} />
          <TaskList
            tasks={tasks}
            contactsById={contactsById}
            dealsById={dealsById}
            isDimmed={isPlaceholderData}
            onToggle={handleToggle}
            onEdit={openEdit}
            onDelete={setTaskToDelete}
          />
        </>
      )}

      <TaskFormModal
        isOpen={formState.isOpen}
        onClose={closeForm}
        task={formState.task}
        defaults={formState.defaults}
      />

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete task?"
        message={`"${taskToDelete?.title ?? 'This task'}" will be permanently removed. This can't be undone.`}
        confirmLabel="Delete"
      />
    </>
  )
}