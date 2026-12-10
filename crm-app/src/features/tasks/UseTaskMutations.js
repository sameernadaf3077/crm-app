import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { taskService } from '@/services/taskService'
import { applyOptimistic, patchListItem, removeListItem, rollback } from '@/utils/OptimisticCache'
import { taskKeys } from './useTasks'

/** Identifies "a checkbox toggle is in flight" so overlapping toggles can be counted. */
const TOGGLE_KEY = ['tasks', 'toggle']

/** POST /tasks. The form handles errors (field mapping), so no error toast here. */
export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: taskService.create,
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() })
      toast.success(`Task "${task.title}" added`)
    },
  })
}

/** PATCH /tasks/:id from the edit form. Called as mutate({ id, values }). */
export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, values }) => taskService.update(id, values),
    onSuccess: (task) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() })
      toast.success(`Task "${task.title}" updated`)
    },
  })
}

/**
 * Checkbox: flips status between done and todo, OPTIMISTICALLY. No success toast, because
 * ticking ten tasks in a row shouldn't produce ten toasts.
 */
export function useToggleTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: TOGGLE_KEY,
    mutationFn: ({ id, status }) => taskService.update(id, { status }),
    onMutate: ({ id, status }) =>
      applyOptimistic(queryClient, taskKeys.lists(), (old) => patchListItem(old, id, { status })),
    onError: (error, _variables, context) => {
      rollback(queryClient, context)
      toast.error(`Could not update task: ${error.message}`)
    },
    onSettled: () => {
      // Only the LAST overlapping toggle refetches. An earlier refetch would land while a later
      // optimistic change is still pending and briefly flip that row back.
      // (During onSettled this mutation still counts as pending, hence "=== 1".)
      if (queryClient.isMutating({ mutationKey: TOGGLE_KEY }) === 1) {
        queryClient.invalidateQueries({ queryKey: taskKeys.lists() })
      }
    },
  })
}

/** DELETE /tasks/:id, optimistic. */
export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: taskService.remove,
    onMutate: (id) =>
      applyOptimistic(queryClient, taskKeys.lists(), (old) => removeListItem(old, id)),
    onError: (error, _id, context) => {
      rollback(queryClient, context)
      toast.error(`Could not delete task: ${error.message}`)
    },
    onSuccess: () => toast.success('Task deleted'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: taskKeys.lists() }),
  })
}