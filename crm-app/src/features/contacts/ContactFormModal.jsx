import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { Button, Input, Modal, Select } from '@/components/ui'
import { applyServerErrors } from '@/utils/formErrors'
// import { CONTACT_FORM_FIELDS, EMPTY_CONTACT, ContactSchema } from './ContactSchema'
 import { CONTACT_FORM_FIELDS, EMPTY_CONTACT, ContactSchema } from './ContactSchema'
import { CONTACT_STATUS_META } from './contactStatus'
import { useCreateContact, useUpdateContact } from './useContactMutations'


function toFormValues(contact) {
  if (!contact) return EMPTY_CONTACT
  return {
    name: contact.name ?? '',
    email: contact.email ?? '',
    phone: contact.phone ?? '',
    company: contact.company ?? '',
    jobTitle: contact.jobTitle ?? '',
    status: contact.status,
  }
}

/**
 * The form itself. It only exists while the modal is open (Modal renders nothing when closed),
 * so every opening starts with fresh defaultValues and no stale errors.
 */
function ContactForm({ contact, onClose }) {
  const isEdit = Boolean(contact)
  const [serverError, setServerError] = useState('')

  const createMutation = useCreateContact()
  const updateMutation = useUpdateContact()
  const mutation = isEdit ? updateMutation : createMutation

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: toFormValues(contact),
    mode: 'onTouched', // validate after the first blur, then on every change
  })

  // Focus the first field. The small delay lets Modal finish focusing its own panel first
  useEffect(() => {
    const timerId = setTimeout(() => setFocus('name'), 50)
    return () => clearTimeout(timerId)
  }, [setFocus])

  const onSubmit = (values) => {
    setServerError('')

    const callbacks = {
      onSuccess: () => onClose(),
      onError: (error) => {
        // 422 field errors go under their inputs. Anything else becomes a banner.
        const handled = applyServerErrors(error, setError, CONTACT_FORM_FIELDS)
        if (!handled) setServerError(error.message)
      },
    }

    if (isEdit) updateMutation.mutate({ id: contact.id, values }, callbacks)
    else createMutation.mutate(values, callbacks)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {serverError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full name"
          autoComplete="off"
          placeholder="Jane Doe"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="off"
          placeholder="jane@company.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Phone"
          type="tel"
          autoComplete="off"
          placeholder="+91 98765 43210"
          hint="Optional"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <Input
          label="Company"
          autoComplete="off"
          placeholder="Acme Corp"
          error={errors.company?.message}
          {...register('company')}
        />
        <Input
          label="Job title"
          autoComplete="off"
          placeholder="Head of Sales"
          error={errors.jobTitle?.message}
          {...register('jobTitle')}
        />
        <Select label="Status" error={errors.status?.message} {...register('status')}>
          {Object.entries(CONTACT_STATUS_META).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
          Cancel
        </Button>
        {/* type="submit" is required: our Button defaults to type="button" */}
        <Button
          type="submit"
          isLoading={mutation.isPending}
          disabled={isEdit && !isDirty}
        >
          {isEdit ? 'Save changes' : 'Add contact'}
        </Button>
      </div>
    </form>
  )
}

/** Pass `contact` to edit, or leave it undefined/null to create. */
export default function ContactFormModal({ isOpen, onClose, contact }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={contact ? 'Edit contact' : 'Add contact'}
      size="md"
    >
      <ContactForm contact={contact} onClose={onClose} />
    </Modal>
  )
}