import { useState } from 'react'
import { Plus, Users } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { Button, EmptyState, Modal } from '@/components/ui'
import useDocumentTitle from '@/hooks/useDocumentTitle'

export default function ContactsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  useDocumentTitle('Contacts')

  const openModal = () => setIsModalOpen(true)
  const closeModal = () => setIsModalOpen(false)

  return (
    <>
      <PageHeader
        title="Contacts"
        description="People and companies you work with."
        actions={
          <Button leftIcon={Plus} onClick={openModal}>
            Add contact
          </Button>
        }
      />

      <EmptyState
        icon={Users}
        title="No contacts yet"
        description="The contacts table, search and filters arrive on Day 5."
        action={<Button onClick={openModal}>Add your first contact</Button>}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title="Add contact"
        footer={
          <>
            <Button variant="secondary" onClick={closeModal}>
              Cancel
            </Button>
            <Button onClick={closeModal}>Close</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          The real form (React Hook Form + Zod) is built on Day 6.
        </p>
      </Modal>
    </>
  )
}