import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { dealService } from '@/services/dealService'
import { QUERY_KEYS } from '@/utils/constants'
import { createQueryKeys } from '@/utils/queryKeys'

export const dealKeys = createQueryKeys(QUERY_KEYS.DEALS)

/** @param {{ search?: string, stage?: string, contactId?: string, page?: number, limit?: number }} [params] */
export function useDeals(params = {}) {
  return useQuery({
    queryKey: dealKeys.list(params),
    queryFn: ({ signal }) => dealService.getList(params, signal),
    placeholderData: keepPreviousData,
  })
}