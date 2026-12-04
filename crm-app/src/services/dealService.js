import { createCrudService } from './createCrudService'

/**
 * @typedef {Object} Deal
 * @property {string} id
 * @property {string} title
 * @property {string} contactId
 * @property {number} value
 * @property {'lead'|'qualified'|'proposal'|'won'|'lost'} stage
 * @property {string|null} expectedCloseDate ISO date
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/** List params: { search, stage, contactId, sort, order, page, limit } */
export const dealService = createCrudService('deals')