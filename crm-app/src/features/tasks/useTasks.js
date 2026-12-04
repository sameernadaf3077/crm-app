import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { taskService } from '@/services/taskService'
import { QUERY_KEYS } from '@/utils/constants'
import { createQueryKeys } from '@/utils/queryKeys'

export const taskKeys = createQueryKeys(QUERY_KEYS.TASKS)

/** @param {{ search?: string, status?: string, priority?: string, contactId?: string, page?: number, limit?: number }} [params] */
export function useTasks(params = {}) {
  return useQuery({
    queryKey: taskKeys.list(params),
    queryFn: ({ signal }) => taskService.getList(params, signal),
    placeholderData: keepPreviousData,
  })
}