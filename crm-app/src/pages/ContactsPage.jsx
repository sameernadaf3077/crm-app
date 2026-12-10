import { useEffect, useState } from 'react'
import { Plus, SearchX, Users } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { Button, Card, ConfirmDialog, EmptyState, ErrorState, Pagination } from '@/components/ui'
import Can from '@/features/auth/Can'
import ContactFormModal from '@/features/contacts/ContactFormModal'
import ContactsTable from '@/features/contacts/ContactsTable'
import ContactsToolbar from '@/features/contacts/ContactsToolbar'
import useContactFilters, { PAGE_SIZE } from '@/features/contacts/useContactFilters'
import { useDeleteContact } from '@/features/contacts/useContactMutations'
import { useContacts } from '@/features/contacts/useContacts'
import TaskFormModal from '@/features/tasks/TaskFormModal'
import useDocumentTitle from '@/hooks/useDocumentTitle'

export default function ContactsPage() {
  useDocumentTitle('Contacts')

  const { filters, searchInput, setSearchInput, setFilters, resetFilters, hasActiveFilters } =
    useContactFilters()

  // Modal state is local UI state. `contact: null` means "create", an object means "edit"
  const [formState, setFormState] = useState({ isOpen: false, contact: null })
  const [contactToDelete, setContactToDelete] = useState(null)
  // Day 8: "Add task" shortcut. The task modal is pre-filled with this contact
  const [taskFormState, setTaskFormState] = useState({ isOpen: false, contactId: '' })

  const { data, isPending, isError, error, isFetching, isPlaceholderData, refetch } = useContacts({
    search: filters.search,
    status: filters.status,
    sort: filters.sort,
    order: filters.order,
    page: filters.page,
    limit: PAGE_SIZE,
  })
  const deleteMutation = useDeleteContact()

  const contacts = data?.data ?? []
  const meta = data?.meta

  // URL says page 99 but only 3 exist (or we just deleted the last row of the last page)
  useEffect(() => {
    if (meta && filters.page > meta.totalPages) {
      setFilters({ page: meta.totalPages }, { replace: true })
    }
  }, [meta, filters.page, setFilters])

  const handleSort = (field) => {
    if (filters.sort === field) {
      setFilters({ order: filters.order === 'asc' ? 'desc' : 'asc' })
    } else {
      setFilters({ sort: field, order: field === 'createdAt' ? 'desc' : 'asc' })
    }
  }

  const openCreate = () => setFormState({ isOpen: true, contact: null })
  const openEdit = (contact) => setFormState({ isOpen: true, contact })
  const closeForm = () => setFormState((current) => ({ ...current, isOpen: false }))

  const openAddTask = (contact) => setTaskFormState({ isOpen: true, contactId: contact.id })
  const closeTaskForm = () => setTaskFormState((current) => ({ ...current, isOpen: false }))

  const confirmDelete = () => {
    if (!contactToDelete) return
    // Optimistic: the row disappears now. If the server fails, the hook rolls it back + toasts.
    deleteMutation.mutate(contactToDelete.id)
    setContactToDelete(null)
  }

  // Only "truly empty" when the SERVER says total is 0. During an optimistic delete on the last
  // row of a page, `contacts` is briefly empty while the total is not, so we must not flash this.
  const showEmpty = !isPending && !isError && meta?.total === 0

  return (
    <>
      <PageHeader
        title="Contacts"
        description="People and companies you work with."
        actions={
          <Can permission="contact:create">
            <Button leftIcon={Plus} onClick={openCreate}>
              Add contact
            </Button>
          </Can>
        }
      />

      {/* Announces result counts to screen readers without any visual change */}
      <p className="sr-only" aria-live="polite">
        {meta ? `${meta.total} contacts found` : ''}
      </p>

      <Card padded={false}>
        <ContactsToolbar
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          status={filters.status}
          onStatusChange={(status) => setFilters({ status })}
          hasActiveFilters={hasActiveFilters}
          onReset={resetFilters}
          isFetching={isFetching && !isPending}
        />

        {isError ? (
          <div className="p-5">
            <ErrorState
              title="Couldn't load contacts"
              message={error.message}
              onRetry={() => refetch()}
            />
          </div>
        ) : showEmpty ? (
          <div className="p-5">
            {hasActiveFilters ? (
              <EmptyState
                className="rounded-none border-0"
                icon={SearchX}
                title="No contacts match your filters"
                description="Try a different search term or status."
                action={
                  <Button variant="secondary" onClick={resetFilters}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                className="rounded-none border-0"
                icon={Users}
                title="No contacts yet"
                description="Add your first contact to start building your pipeline."
                action={
                  <Can permission="contact:create">
                    <Button onClick={openCreate}>Add contact</Button>
                  </Can>
                }
              />
            )}
          </div>
        ) : (
          <>
            <ContactsTable
              contacts={contacts}
              isLoading={isPending}
              isDimmed={isPlaceholderData}
              sort={filters.sort}
              order={filters.order}
              onSort={handleSort}
              onEdit={openEdit}
              onDelete={setContactToDelete}
              onAddTask={openAddTask}
              skeletonRows={PAGE_SIZE}
            />
            {meta && (
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                total={meta.total}
                limit={meta.limit}
                itemLabel="contacts"
                disabled={isPlaceholderData}
                onPageChange={(page) => setFilters({ page })}
              />
            )}
          </>
        )}
      </Card>

      <ContactFormModal
        isOpen={formState.isOpen}
        onClose={closeForm}
        contact={formState.contact}
      />

      <TaskFormModal
        isOpen={taskFormState.isOpen}
        onClose={closeTaskForm}
        defaults={{ contactId: taskFormState.contactId }}
      />

      <ConfirmDialog
        isOpen={Boolean(contactToDelete)}
        onClose={() => setContactToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete contact?"
        message={`${contactToDelete?.name ?? 'This contact'} and all of their deals and tasks will be permanently removed. This can't be undone.`}
        confirmLabel="Delete"
      />
    </>
  )
}