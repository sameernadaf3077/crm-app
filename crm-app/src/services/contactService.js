// import { cleanParams } from '@/utils/cleanParams'
// import apiClient from './apiClient'

// /**
//  * Builds the 5 standard REST calls for a resource. Services unwrap the response envelope,

//  * @param {string} resource 
 
// export function createCrudService(resource) {
//   const base = `/${resource}`

//   return {
//     /** @returns {Promise<{ data: any[], meta: { total: number, page: number, limit: number, totalPages: number } }>} */
//     async getList(params = {}, signal) {
//       const { data } = await apiClient.get(base, { params: cleanParams(params), signal })
//       return data
//     },
//     async getById(id, signal) {
//       const { data } = await apiClient.get(`${base}/${id}`, { signal })
//       return data.data
//     },
//     async create(payload) {
//       const { data } = await apiClient.post(base, payload)
//       return data.data
//     },
//     async update(id, payload) {
//       const { data } = await apiClient.patch(`${base}/${id}`, payload)
//       return data.data
//     },
//     async remove(id) {
//       const { data } = await apiClient.delete(`${base}/${id}`)
//       return data.data
//     },
//   }
// }
import { createCrudService } from './createCrudService'

/**
 * @typedef {Object} Contact
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} phone
 * @property {string} company
 * @property {string} jobTitle
 * @property {'lead'|'active'|'inactive'} status
 * @property {string} createdAt ISO date
 * @property {string} updatedAt ISO date
 */

/**
 * List params: { search, status, sort, order, page, limit }
 * @type {ReturnType<typeof createCrudService>}
 */
export const contactService = createCrudService('contacts')