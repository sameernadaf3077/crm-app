import { useMemo, useState } from 'react'
import { Briefcase, Plus, SearchX } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { Button, ConfirmDialog, EmptyState, ErrorState } from '@/components/ui'
import Can from '@/features/auth/Can'
import { useContacts } from '@/features/contacts/useContacts'
import DealBoard, { DealBoardSkeleton } from '@/features/deals/DealBoard'
import DealFormModal from '@/features/deals/DealFormModal'
import DealSummary from '@/features/deals/DealSummary'
import DealsToolbar from '@/features/deals/DealsToolbar'
import { DEAL_STAGE_ORDER } from '@/features/deals/DealStage'
import { useDeleteDeal, useMoveDeal } from '@/features/deals/UseDealMutations'
import { useDeals } from '@/features/deals/useDeals'
import useDebounce from '@/hooks/useDebounce'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { DEAL_STAGES } from '@/utils/constants'

export default function DealsPage() {
  useDocumentTitle('Deals')

  // Filters are local state here (unlike Contacts, a board isn't a list you share a page of)
  const [searchInput, setSearchInput] = useState('')
  const search = useDebounce(searchInput, 400).trim()
  const [stageFilter, setStageFilter] = useState('all')

  const [formState, setFormState] = useState({
    isOpen: false,
    deal: null,
    stage: DEAL_STAGES.LEAD,
  })
  const [dealToDelete, setDealToDelete] = useState(null)

  // No page/limit params -> the mock server returns EVERY matching deal (what a board needs)
  const dealsQuery = useDeals({ search })
  const { data, isPending, isError, error, isFetching, isPlaceholderData, refetch } = dealsQuery
  const deals = useMemo(() => data?.data ?? [], [data])

  // All contacts, once: used for card names and the form's contact <select>
  const contactsQuery = useContacts({ sort: 'name', order: 'asc' })
  const contacts = useMemo(() => contactsQuery.data?.data ?? [], [contactsQuery.data])
  const contactsById = useMemo(
    () => Object.fromEntries(contacts.map((contact) => [contact.id, contact])),
    [contacts],
  )

  const moveMutation = useMoveDeal()
  const deleteMutation = useDeleteDeal()

  const visibleStages = stageFilter === 'all' ? DEAL_STAGE_ORDER : [stageFilter]
  const hasActiveFilters = Boolean(search) || stageFilter !== 'all'

  const handleMove = (dealId, stage) => {
    const deal = deals.find((item) => item.id === dealId)
    if (!deal || deal.stage === stage) return // dropped back on its own column: nothing to do
    moveMutation.mutate({ id: dealId, stage })
  }

  const openCreate = (stage = DEAL_STAGES.LEAD) => setFormState({ isOpen: true, deal: null, stage })
  const openEdit = (deal) => setFormState({ isOpen: true, deal, stage: deal.stage })
  const closeForm = () => setFormState((current) => ({ ...current, isOpen: false }))

  const confirmDelete = () => {
    if (!dealToDelete) return
    deleteMutation.mutate(dealToDelete.id) // optimistic: the card disappears now
    setDealToDelete(null)
  }

  const resetFilters = () => {
    setSearchInput('')
    setStageFilter('all')
  }

  const showEmpty = !isPending && !isError && data?.meta.total === 0

  return (
    <>
      <PageHeader
        title="Deals"
        description="Drag cards between stages, or use the menu on each card."
        actions={
          <Can permission="deal:create">
            <Button leftIcon={Plus} onClick={() => openCreate()}>
              Add deal
            </Button>
          </Can>
        }
      />

      <DealsToolbar
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        stage={stageFilter}
        onStageChange={setStageFilter}
        hasActiveFilters={hasActiveFilters}
        onReset={resetFilters}
        isFetching={isFetching && !isPending}
      />

      {isError ? (
        <ErrorState title="Couldn't load deals" message={error.message} onRetry={() => refetch()} />
      ) : isPending ? (
        <DealBoardSkeleton />
      ) : showEmpty ? (
        hasActiveFilters ? (
          <EmptyState
            icon={SearchX}
            title="No deals match your search"
            description="Try a different search term."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Briefcase}
            title="No deals yet"
            description="Create your first deal to start tracking your pipeline."
            action={
              <Can permission="deal:create">
                <Button onClick={() => openCreate()}>Add deal</Button>
              </Can>
            }
          />
        )
      ) : (
        <>
          <DealSummary deals={deals} />
          <DealBoard
            deals={deals}
            stages={visibleStages}
            contactsById={contactsById}
            isDimmed={isPlaceholderData}
            onMove={handleMove}
            onEdit={openEdit}
            onDelete={setDealToDelete}
            onAdd={openCreate}
          />
        </>
      )}

      <DealFormModal
        isOpen={formState.isOpen}
        onClose={closeForm}
        deal={formState.deal}
        defaultStage={formState.stage}
        contacts={contacts}
        isContactsLoading={contactsQuery.isPending}
      />

      <ConfirmDialog
        isOpen={Boolean(dealToDelete)}
        onClose={() => setDealToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete deal?"
        message={`"${dealToDelete?.title ?? 'This deal'}" will be permanently removed. Tasks linked to it are kept but lose the link. This can't be undone.`}
        confirmLabel="Delete"
      />
    </>
  )
}