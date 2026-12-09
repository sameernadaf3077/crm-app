import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { dealKeys } from '@/features/deals/useDeals'
import { taskKeys } from '@/features/tasks/useTasks'
import { contactService } from '@/services/contactService'
import { contactKeys } from './useContacts'

/** POST /contacts. Errors are handled by the form (field mapping), so no error toast here. */
export function useCreateContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: contactService.create,
    onSuccess: (contact) => {
      queryClient.invalidateQueries({ queryKey: contactKeys.lists() })
      toast.success(`${contact.name} was added`)
    },
  })
}

/** PATCH /contacts/:id. Called as mutate({ id, values }). */
export function useUpdateContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, values }) => contactService.update(id, values),
    onSuccess: (contact) => {
      // Write the fresh record straight into the detail cache, then refresh all lists
      queryClient.setQueryData(contactKeys.detail(contact.id), contact)
      queryClient.invalidateQueries({ queryKey: contactKeys.lists() })
      toast.success(`${contact.name} was updated`)
    },
  })
}

/** Removes a contact from every cached list and fixes the totals. */
function removeFromLists(old, id) {
  if (!old?.data) return old
  const total = Math.max(0, old.meta.total - 1)
  return {
    ...old,
    data: old.data.filter((contact) => contact.id !== id),
    meta: { ...old.meta, total, totalPages: Math.max(1, Math.ceil(total / old.meta.limit)) },
  }
}

/**
 * DELETE /contacts/:id with an OPTIMISTIC update:
 * the row vanishes immediately, and comes back if the server says no.
 */
export function useDeleteContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: contactService.remove,

    onMutate: async (id) => {
      // 1. Stop in-flight list fetches so they can't overwrite our optimistic edit
      await queryClient.cancelQueries({ queryKey: contactKeys.lists() })
      // 2. Snapshot every cached list: [[queryKey, data], ...]
      const snapshots = queryClient.getQueriesData({ queryKey: contactKeys.lists() })
      // 3. Apply the optimistic edit to all of them
      queryClient.setQueriesData({ queryKey: contactKeys.lists() }, (old) => removeFromLists(old, id))
      // 4. Whatever we return here arrives as `context` in onError
      return { snapshots }
    },

    onError: (error, _id, context) => {
      context?.snapshots.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data))
      toast.error(`Could not delete contact: ${error.message}`)
    },

    onSuccess: () => toast.success('Contact deleted'),

    // Runs after success OR failure: re-sync with the server's truth
    onSettled: (_data, _error, id) => {
      queryClient.removeQueries({ queryKey: contactKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: contactKeys.lists() })
      // The server cascades: the contact's deals and tasks are gone too
      queryClient.invalidateQueries({ queryKey: dealKeys.all })
      queryClient.invalidateQueries({ queryKey: taskKeys.all })
    },
  })
}