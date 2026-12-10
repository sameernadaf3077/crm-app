/**
 * The 4-step optimistic-update pattern, extracted after its third use.
 *   onMutate: applyOptimistic(...)   -> cancel fetches, snapshot, edit the cache
 *   onError:  rollback(...)          -> restore the snapshots
 * Updaters must return NEW objects. Never mutate cached data.
 */

/**
 * Cancels in-flight fetches for the list queries, snapshots them, then applies `updater`
 * to every cached list. Returns the context that onError passes back to rollback().
 * @param {import('@tanstack/react-query').QueryClient} queryClient
 * @param {readonly unknown[]} listKey e.g. taskKeys.lists()
 * @param {(old: any) => any} updater
 */
export async function applyOptimistic(queryClient, listKey, updater) {
  await queryClient.cancelQueries({ queryKey: listKey })
  const snapshots = queryClient.getQueriesData({ queryKey: listKey })
  queryClient.setQueriesData({ queryKey: listKey }, updater)
  return { snapshots }
}

export function rollback(queryClient, context) {
  context?.snapshots.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data))
}

/** Cached list shape is { data: [...], meta: {...} }. Shallow-merges `patch` into one item. */
export function patchListItem(old, id, patch) {
  if (!old?.data) return old
  return { ...old, data: old.data.map((item) => (item.id === id ? { ...item, ...patch } : item)) }
}

/** Removes one item and keeps meta.total / totalPages consistent. */
export function removeListItem(old, id) {
  if (!old?.data) return old
  const total = Math.max(0, old.meta.total - 1)
  return {
    ...old,
    data: old.data.filter((item) => item.id !== id),
    meta: { ...old.meta, total, totalPages: Math.max(1, Math.ceil(total / old.meta.limit)) },
  }
}