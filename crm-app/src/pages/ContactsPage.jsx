import { useState,useEffect } from 'react'
import { Plus, Users,SearchX } from 'lucide-react'
import { toast } from 'sonner'
import PageHeader from '@/components/layout/PageHeader'
import { Button,Card,ErrorState,Pagination, EmptyState, Modal } from '@/components/ui'
import ContactsTable from '@/features/contacts/ContactsTable'
import ContactsToolbar from '@/features/contacts/ContactsToolbar'
import useContactFilters, { PAGE_SIZE } from '@/features/contacts/useContactFilters'
import { useContacts } from '@/features/contacts/useContacts'

import useDocumentTitle from '@/hooks/useDocumentTitle'

export default function ContactsPage() {
  useDocumentTitle('Contacts')

  const { filters, searchInput, setSearchInput, setFilters, resetFilters, hasActiveFilters } =
    useContactFilters()

  const { data, isPending, isError, error, isFetching, isPlaceholderData, refetch } = useContacts({
    search: filters.search,
    status: filters.status,
    sort: filters.sort,
    order: filters.order,
    page: filters.page,
    limit: PAGE_SIZE,
  })

  const contacts = data?.data ?? []
  const meta = data?.meta

  // URL says page 99 but only 3 exist: the server clamps it, so we fix the URL to match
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

  const handleAddContact = () => toast.info('The contact form arrives on Day 6')

  const showEmpty = !isPending && !isError && contacts.length === 0

  return (
    <>
      <PageHeader
        title="Contacts"
        description="People and companies you work with."
        actions={
          <Button leftIcon={Plus} onClick={handleAddContact}>
            Add contact
          </Button>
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
                action={<Button variant="secondary" onClick={resetFilters}>Clear filters</Button>}
              />
            ) : (
              <EmptyState
                className="rounded-none border-0"
                icon={Users}
                title="No contacts yet"
                description="Add your first contact to start building your pipeline."
                action={<Button onClick={handleAddContact}>Add contact</Button>}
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
    </>
  )
}
