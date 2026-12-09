import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { Button, Input, Modal, Select, Spinner } from '@/components/ui'
import { applyServerErrors } from '@/utils/formErrors'
import { toDateInputValue } from '@/utils/formatters'
import { DEAL_FORM_FIELDS, EMPTY_DEAL, dealSchema, toDealPayload } from './DealSchema'
import { DEAL_STAGE_META, DEAL_STAGE_ORDER } from './DealStage'
import { useCreateDeal, useUpdateDeal } from './UseDealMutations'

function toFormValues(deal, defaultStage) {
  if (!deal) return { ...EMPTY_DEAL, stage: defaultStage }
  return {
    title: deal.title ?? '',
    contactId: deal.contactId ?? '',
    value: String(deal.value ?? ''),
    stage: deal.stage,
    expectedCloseDate: toDateInputValue(deal.expectedCloseDate),
  }
}

/**
 * Mounted only while the modal is open AND contacts are loaded. The contact <select> must
 * already have its <option>s when RHF applies the default value, otherwise the value is lost.
 */
function DealForm({ deal, defaultStage, contacts, onClose }) {
  const isEdit = Boolean(deal)
  const [serverError, setServerError] = useState('')

  const createMutation = useCreateDeal()
  const updateMutation = useUpdateDeal()
  const mutation = isEdit ? updateMutation : createMutation

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(dealSchema),
    defaultValues: toFormValues(deal, defaultStage),
    mode: 'onTouched',
  })

  useEffect(() => {
    const timerId = setTimeout(() => setFocus('title'), 50)
    return () => clearTimeout(timerId)
  }, [setFocus])

  const onSubmit = (values) => {
    setServerError('')
    const payload = toDealPayload(values)

    const callbacks = {
      onSuccess: () => onClose(),
      onError: (error) => {
        const handled = applyServerErrors(error, setError, DEAL_FORM_FIELDS)
        if (!handled) setServerError(error.message)
      },
    }

    if (isEdit) updateMutation.mutate({ id: deal.id, values: payload }, callbacks)
    else createMutation.mutate(payload, callbacks)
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

      <Input
        label="Deal title"
        autoComplete="off"
        placeholder="Acme Corp - Annual License"
        error={errors.title?.message}
        {...register('title')}
      />

      <Select label="Contact" error={errors.contactId?.message} {...register('contactId')}>
        <option value="">Select a contact...</option>
        {contacts.map((contact) => (
          <option key={contact.id} value={contact.id}>
            {contact.name}
            {contact.company ? ` - ${contact.company}` : ''}
          </option>
        ))}
      </Select>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Value"
          type="number"
          inputMode="decimal"
          min="0"
          placeholder="50000"
          hint="Amount in INR"
          error={errors.value?.message}
          {...register('value')}
        />
        <Select label="Stage" error={errors.stage?.message} {...register('stage')}>
          {DEAL_STAGE_ORDER.map((stage) => (
            <option key={stage} value={stage}>
              {DEAL_STAGE_META[stage].label}
            </option>
          ))}
        </Select>
      </div>

      <Input
        label="Expected close date"
        type="date"
        hint="Optional"
        error={errors.expectedCloseDate?.message}
        {...register('expectedCloseDate')}
      />

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
          Cancel
        </Button>
        <Button type="submit" isLoading={mutation.isPending} disabled={isEdit && !isDirty}>
          {isEdit ? 'Save changes' : 'Add deal'}
        </Button>
      </div>
    </form>
  )
}

/** Pass `deal` to edit. For create, pass `deal={null}` and a `defaultStage`. */
export default function DealFormModal({
  isOpen,
  onClose,
  deal,
  defaultStage,
  contacts,
  isContactsLoading,
}) {
  let body
  if (isContactsLoading) {
    body = (
      <div className="flex justify-center py-10">
        <Spinner size="lg" label="Loading contacts" />
      </div>
    )
  } else if (contacts.length === 0) {
    body = (
      <p className="text-sm text-slate-600">
        You need at least one contact before you can create a deal. Add a contact first.
      </p>
    )
  } else {
    body = (
      <DealForm deal={deal} defaultStage={defaultStage} contacts={contacts} onClose={onClose} />
    )
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={deal ? 'Edit deal' : 'Add deal'} size="md">
      {body}
    </Modal>
  )
}