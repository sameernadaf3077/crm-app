/**
 * Builds a consistent set of query keys for one resource.
 *   keys.all          -> ['contacts']                       (everything)
 *   keys.lists()      -> ['contacts', 'list']               (invalidate all lists)
 *   keys.list(params) -> ['contacts', 'list', { page: 1 }]  (one specific list)
 *   keys.detail(id)   -> ['contacts', 'detail', 'contact_1']
 * @param {string} base
 */
export function createQueryKeys(base) {
  return {
    all: [base],
    lists: () => [base, 'list'],
    list: (params = {}) => [base, 'list', params],
    details: () => [base, 'detail'],
    detail: (id) => [base, 'detail', id],
  }
}