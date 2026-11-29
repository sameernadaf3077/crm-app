import { useState } from 'react'
import { Inbox, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import PageHeader from '@/components/layout/PageHeader'
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Spinner,
} from '@/components/ui'
import useDocumentTitle from '@/hooks/useDocumentTitle'

/** Living style guide: every reusable component in every state. Great for manual testing. */
export default function UiKitPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  useDocumentTitle('UI Kit')

  const handleSave = () => {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      toast.success('Saved successfully')
    }, 1500)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="UI Kit" description="Reusable building blocks used across the CRM." />

      <Card title="Buttons" description="Variants, sizes, icons and loading state">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger" leftIcon={Trash2}>
            Delete
          </Button>
          <Button variant="ghost">Ghost</Button>
          <Button disabled>Disabled</Button>
          <Button leftIcon={Plus} isLoading={isSaving} onClick={handleSave}>
            {isSaving ? 'Saving...' : 'Click to save'}
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </Card>

      <Card title="Inputs" description="Label, hint and error states">
        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Full name" placeholder="Jane Doe" />
          <Input label="Email" hint="We never share your email." placeholder="jane@company.com" />
          <Input label="Phone" error="Enter a valid phone number" defaultValue="12" />
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Badges">
          <div className="flex flex-wrap gap-2">
            <Badge>Neutral</Badge>
            <Badge variant="brand">Lead</Badge>
            <Badge variant="success">Won</Badge>
            <Badge variant="warning">Proposal</Badge>
            <Badge variant="danger">Lost</Badge>
          </div>
        </Card>

        <Card title="Spinner and Avatar">
          <div className="flex items-center gap-5">
            <Spinner size="sm" />
            <Spinner size="md" />
            <Spinner size="lg" />
            <Avatar name="Alex Morgan" size="sm" />
            <Avatar name="Priya Sharma" />
            <Avatar name="Chen" size="lg" />
          </div>
        </Card>
      </div>

      <Card title="Empty state">
        <EmptyState
          icon={Inbox}
          title="Nothing here yet"
          description="Use this whenever a list has no data."
          action={<Button onClick={() => setIsModalOpen(true)}>Open modal</Button>}
        />
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Example modal"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setIsModalOpen(false)
                toast.success('Confirmed')
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Press Escape, click the overlay, or use the buttons to close. Background scroll is locked
          while this is open.
        </p>
      </Modal>
    </div>
  )
}