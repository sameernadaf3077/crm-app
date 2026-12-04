import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, RefreshCw, RotateCcw, ShieldAlert, UserPlus, Users } from 'lucide-react'
import { toast } from 'sonner'
import PageHeader from '@/components/layout/PageHeader'
import { Badge, Button, Card, EmptyState, Spinner } from '@/components/ui'
import { contactKeys, useContacts } from '@/features/contacts/useContacts'
import { useDeals } from '@/features/deals/useDeals'
import { useTasks } from '@/features/tasks/useTasks'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { contactService } from '@/services/contactService'
import { resetDb } from '@/services/mock/db'
import { getMockSettings, updateMockSettings } from '@/services/mock/mockConfig'
import { CONTACT_STATUS } from '@/utils/constants'

const SELECT_CLASS =
  'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-brand-500 focus:ring-4 focus:ring-brand-100 focus:outline-none'

const STATUS_VARIANT = {
  [CONTACT_STATUS.LEAD]: 'brand',
  [CONTACT_STATUS.ACTIVE]: 'success',
  [CONTACT_STATUS.INACTIVE]: 'neutral',
}

function StatCard({ label, value }) {
  return (
    <Card>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-slate-900">{value ?? '-'}</p>
    </Card>
  )
}

/** Developer page: test the mock API, TanStack Query states and error handling in one place. */
export default function ApiLabPage() {
  useDocumentTitle('API Lab')
  const queryClient = useQueryClient()

  const [settings, setSettings] = useState(() => getMockSettings())
  const [params, setParams] = useState({
    page: 1,
    limit: 5,
    status: 'all',
    sort: 'createdAt',
    order: 'desc',
  })

  const contactsQuery = useContacts(params)
  const dealsQuery = useDeals({ page: 1, limit: 1 }) // we only need meta.total
  const tasksQuery = useTasks({ page: 1, limit: 1 })

  const { data, isPending, isError, error, isFetching, isPlaceholderData, refetch } = contactsQuery
  const contacts = data?.data ?? []
  const meta = data?.meta

  // Any filter change goes back to page 1, unless the patch itself sets the page
  const updateParams = (patch) => setParams((current) => ({ ...current, page: 1, ...patch }))

  const handleSettingChange = (key, value) => {
    setSettings(updateMockSettings({ [key]: Number(value) }))
  }

  const handleReset = () => {
    resetDb()
    queryClient.invalidateQueries() // everything cached is now stale
    toast.success('Database reset to seed data')
  }

  // Preview of Day 6: a full mutation pattern. Here only enough to test POST + invalidation.
  const createMutation = useMutation({
    mutationFn: contactService.create,
    onSuccess: (contact) => {
      toast.success(`Created ${contact.name}`)
      queryClient.invalidateQueries({ queryKey: contactKeys.lists() })
    },
    onError: (err) => {
      const details = err.errors ? `: ${Object.values(err.errors).join(', ')}` : ''
      toast.error(`${err.message}${details}`)
    },
  })

  const createRandomContact = () => {
    const n = Math.floor(Math.random() * 9000) + 1000
    createMutation.mutate({
      name: `Test User ${n}`,
      email: `test${n}@example.com`,
      company: 'Lab Inc',
    })
  }

  const createInvalidContact = () => {
    createMutation.mutate({ name: '', email: 'not-an-email' })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="API Lab"
        description="Test the mock backend, caching and loading/error states."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Contacts" value={meta?.total} />
        <StatCard label="Deals" value={dealsQuery.data?.meta.total} />
        <StatCard label="Tasks" value={tasksQuery.data?.meta.total} />
      </div>

      <Card title="Mock server controls" description="Changes apply to the next request">
        <div className="flex flex-wrap items-end gap-4">
          <label className="text-sm font-medium text-slate-700">
            <span className="mb-1.5 block">Latency</span>
            <select
              className={SELECT_CLASS}
              value={settings.delayMs}
              onChange={(e) => handleSettingChange('delayMs', e.target.value)}
            >
              {[0, 300, 600, 1500, 3000].map((ms) => (
                <option key={ms} value={ms}>
                  {ms} ms
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            <span className="mb-1.5 block">Error rate</span>
            <select
              className={SELECT_CLASS}
              value={settings.errorRate}
              onChange={(e) => handleSettingChange('errorRate', e.target.value)}
            >
              {[0, 0.25, 0.5, 1].map((rate) => (
                <option key={rate} value={rate}>
                  {rate * 100}%
                </option>
              ))}
            </select>
          </label>
          <Button variant="secondary" leftIcon={RotateCcw} onClick={handleReset}>
            Reset database
          </Button>
          <Button
            leftIcon={UserPlus}
            onClick={createRandomContact}
            isLoading={createMutation.isPending}
          >
            Create random contact
          </Button>
          <Button variant="danger" leftIcon={ShieldAlert} onClick={createInvalidContact}>
            Send invalid contact (422)
          </Button>
        </div>
      </Card>

      <Card
        title="Contacts query"
        description="useContacts(params) with filter, sort and pagination"
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Badge variant="brand">status: {contactsQuery.status}</Badge>
            <Badge variant={isFetching ? 'warning' : 'neutral'}>
              fetchStatus: {contactsQuery.fetchStatus}
            </Badge>
          </div>
        }
      >
        <div className="mb-4 flex flex-wrap gap-3">
          <select
            className={SELECT_CLASS}
            aria-label="Filter by status"
            value={params.status}
            onChange={(e) => updateParams({ status: e.target.value })}
          >
            <option value="all">All statuses</option>
            {Object.values(CONTACT_STATUS).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <select
            className={SELECT_CLASS}
            aria-label="Sort contacts"
            value={`${params.sort}:${params.order}`}
            onChange={(e) => {
              const [sort, order] = e.target.value.split(':')
              updateParams({ sort, order })
            }}
          >
            <option value="createdAt:desc">Newest first</option>
            <option value="createdAt:asc">Oldest first</option>
            <option value="name:asc">Name A-Z</option>
            <option value="name:desc">Name Z-A</option>
          </select>
        </div>

        {isPending ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 rounded-lg bg-red-50 px-6 py-10 text-center"
          >
            <AlertTriangle className="text-red-600" aria-hidden="true" />
            <p className="text-sm font-medium text-red-700">{error.message}</p>
            <Button variant="secondary" leftIcon={RefreshCw} onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        ) : contacts.length === 0 ? (
          <EmptyState icon={Users} title="No contacts match these filters" />
        ) : (
          <>
            <div
              className={`overflow-x-auto transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}
            >
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Name</th>
                    <th className="py-2 pr-4 font-medium">Email</th>
                    <th className="py-2 pr-4 font-medium">Company</th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {contacts.map((contact) => (
                    <tr key={contact.id}>
                      <td className="py-3 pr-4 font-medium text-slate-900">{contact.name}</td>
                      <td className="py-3 pr-4 text-slate-600">{contact.email}</td>
                      <td className="py-3 pr-4 text-slate-600">{contact.company}</td>
                      <td className="py-3">
                        <Badge variant={STATUS_VARIANT[contact.status]}>{contact.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Page {meta.page} of {meta.totalPages} &middot; {meta.total} contacts
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={meta.page <= 1}
                  onClick={() => setParams((p) => ({ ...p, page: p.page - 1 }))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={meta.page >= meta.totalPages || isPlaceholderData}
                  onClick={() => setParams((p) => ({ ...p, page: p.page + 1 }))}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  )
}