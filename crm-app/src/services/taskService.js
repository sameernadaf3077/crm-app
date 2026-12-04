import { createCrudService } from './createCrudService'

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {string|null} contactId
 * @property {string|null} dealId
 * @property {string|null} dueDate ISO date
 * @property {'low'|'medium'|'high'} priority
 * @property {'todo'|'in_progress'|'done'} status
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/** List params: { search, status, priority, contactId, dealId, sort, order, page, limit } */
export const taskService = createCrudService('tasks')