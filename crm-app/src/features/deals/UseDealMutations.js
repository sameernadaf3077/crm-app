import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { taskKeys } from '@/features/tasks/useTasks'
import { dealService } from '@/services/dealService'
import { DEAL_STAGE_LABELS } from '@/utils/constants'
import { dealKeys } from './useDeals'

/* ---------- optimistic helpers (the same 4 steps as Day 6, now reusable) ---------- */

/**
 * Cancel in-flight list fetches, snapshot every cached deal list, apply `updater` to all of
 * them. Returns the snapshots so onError can restore them.
 */
async function applyOptimistic(queryClient, updater) {
  await queryClient.cancelQueries({ queryKey: dealKeys.lists() })
  const snapshots = queryClient.getQueriesData({ queryKey: dealKeys.lists() })
  queryClient.setQueriesData({ queryKey: dealKeys.lists() }, updater)
  return { snapshots }
}

function rollback(queryClient, context) {
  context?.snapshots.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data))
}

/** Updaters must return NEW objects. Never mutate cached data. */
function patchDeal(old, id, patch) {
  if (!old?.data) return old
  return { ...old, data: old.data.map((deal) => (deal.id === id ? { ...deal, ...patch } : deal)) }
}

function removeDeal(old, id) {
  if (!old?.data) return old
  const total = Math.max(0, old.meta.total - 1)
  return {
    ...old,
    data: old.data.filter((deal) => deal.id !== id),
    meta: { ...old.meta, total, totalPages: Math.max(1, Math.ceil(total / old.meta.limit)) },
  }
}

/* ---------- mutations ---------- */

/** POST /deals. The form handles errors (field mapping), so no error toast here. */
export function useCreateDeal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: dealService.create,
    onSuccess: (deal) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.lists() })
      toast.success(`${deal.title} was added`)
    },
  })
}

/** PATCH /deals/:id from the edit form. Called as mutate({ id, values }). */
export function useUpdateDeal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, values }) => dealService.update(id, values),
    onSuccess: (deal) => {
      queryClient.invalidateQueries({ queryKey: dealKeys.lists() })
      toast.success(`${deal.title} was updated`)
    },
  })
}

/**
 * Drag-and-drop / "Move to": change only the stage, OPTIMISTICALLY.
 * Low risk and almost always succeeds, so waiting for the server would feel sluggish.
 */
export function useMoveDeal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, stage }) => dealService.update(id, { stage }),
    onMutate: ({ id, stage }) =>
      applyOptimistic(queryClient, (old) => patchDeal(old, id, { stage })),
    onError: (error, _variables, context) => {
      rollback(queryClient, context)
      toast.error(`Could not move deal: ${error.message}`)
    },
    onSuccess: (deal) => toast.success(`Moved to ${DEAL_STAGE_LABELS[deal.stage]}`),
    onSettled: () => queryClient.invalidateQueries({ queryKey: dealKeys.lists() }),
  })
}

/** DELETE /deals/:id, optimistic. Linked tasks stay but lose their dealId (server rule). */
export function useDeleteDeal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: dealService.remove,
    onMutate: (id) => applyOptimistic(queryClient, (old) => removeDeal(old, id)),
    onError: (error, _id, context) => {
      rollback(queryClient, context)
      toast.error(`Could not delete deal: ${error.message}`)
    },
    onSuccess: () => toast.success('Deal deleted'),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: dealKeys.lists() })
      queryClient.invalidateQueries({ queryKey: taskKeys.all })
    },
  })
}