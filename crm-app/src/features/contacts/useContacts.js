import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { contactService } from '@/services/contactService'
import { QUERY_KEYS } from '@/utils/constants'
import { createQueryKeys } from '@/utils/queryKeys'

export const contactKeys = createQueryKeys(QUERY_KEYS.CONTACTS)

/**
 * Paginated, filterable contact list.
 * `params` is part of the query key, so every filter/page combination is cached separately.
 * @param {{ search?: string, status?: string, sort?: string, order?: string, page?: number, limit?: number }} [params]
 */
export function useContacts(params = {}) {
  return useQuery({
    queryKey: contactKeys.list(params),
    queryFn: ({ signal }) => contactService.getList(params, signal),
    placeholderData: keepPreviousData, // keep showing the old page while the next one loads
  })
}

/** Single contact. Disabled until an id exists. */
export function useContact(id) {
  return useQuery({
    queryKey: contactKeys.detail(id),
    queryFn: ({ signal }) => contactService.getById(id, signal),
    enabled: Boolean(id),
  })
}