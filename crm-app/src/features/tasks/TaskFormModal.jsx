import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { Button, ErrorState, Input, Modal, Select, Spinner, Textarea } from '@/components/ui'
import { useContacts } from '@/features/contacts/useContacts'
import { useDeals } from '@/features/deals/useDeals'
import { applyServerErrors } from '@/utils/formErrors'
import { toDateInputValue } from '@/utils/formatters'
import { EMPTY_TASK, TASK_FORM_FIELDS, taskSchema, toTaskPayload } from './TaskSchema'
import { TASK_PRIORITY_META, TASK_STATUS_META } from './TaskMeta'
import { useCreateTask, useUpdateTask } from './UseTaskMutations'

function toFormValues(task, defaults) {
  if (!task) return { ...EMPTY_TASK, ...defaults }
  return {
    title: task.title ?? '',
    description: task.description ?? '',
    contactId: task.contactId ?? '',
    dealId: task.dealId ?? '',
    dueDate: toDateInputValue(task.dueDate),
    priority: task.priority,
    status: task.status,
  }
}

/**
 * The form. Mounted only after contacts AND deals are loaded, so every <option> exists
 * when React Hook Form applies the default values.
 */
function TaskForm({ task, defaults, contacts, deals, onClose }) {
  const isEdit = Boolean(task)
  const [serverError, setServerError] = useState('')

  const createMutation = useCreateTask()
  const updateMutation = useUpdateTask()
  const mutation = isEdit ? updateMutation : createMutation

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: toFormValues(task, defaults),
    mode: 'onTouched',
  })

  const contactId = watch('contactId')
  const contactDeals = useMemo(
    () => deals.filter((deal) => deal.contactId === contactId),
    [deals, contactId],
  )

  useEffect(() => {
    const timerId = setTimeout(() => setFocus('title'), 50)
    return () => clearTimeout(timerId)
  }, [setFocus])

  const onSubmit = (values) => {
    setServerError('')
    const payload = toTaskPayload(values)

    const callbacks = {
      onSuccess: () => onClose(),
      onError: (error) => {
        const handled = applyServerErrors(error, setError, TASK_FORM_FIELDS)
        if (!handled) setServerError(error.message)
      },
    }

    if (isEdit) updateMutation.mutate({ id: task.id, values: payload }, callbacks)
    else createMutation.mutate(payload, callbacks)
  }

  // Deal placeholder doubles as a hint (we avoid DOM `disabled` on registered fields)
  const dealPlaceholder = !contactId
    ? 'Select a contact first'
    : contactDeals.length === 0
      ? 'No deals for this contact'
      : 'No linked deal'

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
        label="Title"
        autoComplete="off"
        placeholder="Send proposal to Acme"
        error={errors.title?.message}
        {...register('title')}
      />

      <Textarea
        label="Description"
        hint="Optional"
        placeholder="Any notes or context..."
        error={errors.description?.message}
        {...register('description')}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Contact"
          error={errors.contactId?.message}
          // Changing the contact invalidates the chosen deal, so clear it
          {...register('contactId', { onChange: () => setValue('dealId', '') })}
        >
          <option value="">No contact</option>
          {contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.name}
              {contact.company ? ` - ${contact.company}` : ''}
            </option>
          ))}
        </Select>

        <Select label="Linked deal" error={errors.dealId?.message} {...register('dealId')}>
          <option value="">{dealPlaceholder}</option>
          {contactDeals.map((deal) => (
            <option key={deal.id} value={deal.id}>
              {deal.title}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          label="Due date"
          type="date"
          error={errors.dueDate?.message}
          {...register('dueDate')}
        />
        <Select label="Priority" error={errors.priority?.message} {...register('priority')}>
          {Object.entries(TASK_PRIORITY_META).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Select label="Status" error={errors.status?.message} {...register('status')}>
          {Object.entries(TASK_STATUS_META).map(([value, { label }]) => (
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
        <Button type="submit" isLoading={mutation.isPending} disabled={isEdit && !isDirty}>
          {isEdit ? 'Save changes' : 'Add task'}
        </Button>
      </div>
    </form>
  )
}

/**
 * Loads the options the form needs. This component only mounts while the modal is open
 * (Modal renders nothing when closed), so pages that merely include the modal pay nothing.
 * Both queries share their cache with the Tasks and Deals pages.
 */
function TaskFormLoader({ task, defaults, onClose }) {
  const contactsQuery = useContacts({ sort: 'name', order: 'asc' })
  const dealsQuery = useDeals({})

  if (contactsQuery.isError || dealsQuery.isError) {
    return (
      <ErrorState
        title="Couldn't load the form"
        message={(contactsQuery.error ?? dealsQuery.error).message}
        onRetry={() => {
          contactsQuery.refetch()
          dealsQuery.refetch()
        }}
      />
    )
  }

  if (contactsQuery.isPending || dealsQuery.isPending) {
    return (
      <div className="flex justify-center py-10">
        <Spinner size="lg" label="Loading form" />
      </div>
    )
  }

  return (
    <TaskForm
      task={task}
      defaults={defaults}
      contacts={contactsQuery.data.data}
      deals={dealsQuery.data.data}
      onClose={onClose}
    />
  )
}

/**
 * Pass `task` to edit. For create, leave `task` empty and optionally pass
 * `defaults` such as { contactId } to pre-fill fields.
 */
export default function TaskFormModal({ isOpen, onClose, task, defaults }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task ? 'Edit task' : 'Add task'} size="lg">
      <TaskFormLoader task={task} defaults={defaults} onClose={onClose} />
    </Modal>
  )
}