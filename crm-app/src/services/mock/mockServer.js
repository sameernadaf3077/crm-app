import { CONTACT_STATUS, DEAL_STAGES, TASK_PRIORITY, TASK_STATUS } from '@/utils/constants'
import { generateId, getDb, persist } from './db'
import { MockHttpError } from './mockErrors'
import { handleAuthRoute, requireAuth } from './authRoutes'

// Re-export so existing imports (mockAdapter.js) keep working unchanged
export { MockHttpError }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Fills in defaults so every resource config has the same shape. */
function defineResource(config) {
  return {
    filterFields: [],
    nullable: [], // '' becomes null
    numeric: [], // coerced with Number()
    enums: {}, // field -> allowed values
    refs: {}, // field -> collection it must point into
    defaults: {},
    validate: null,
    onDelete: null,
    ...config,
  }
}

const RESOURCES = {
  contacts: defineResource({
    label: 'Contact',
    idPrefix: 'contact',
    writable: ['name', 'email', 'phone', 'company', 'jobTitle', 'status'],
    required: ['name', 'email'],
    defaults: { phone: '', company: '', jobTitle: '', status: CONTACT_STATUS.LEAD },
    searchFields: ['name', 'email', 'company', 'jobTitle'],
    filterFields: ['status'],
    enums: { status: Object.values(CONTACT_STATUS) },
    defaultSort: { field: 'createdAt', order: 'desc' },
    validate(record, db, currentId) {
      const errors = {}
      if (record.email && !EMAIL_PATTERN.test(record.email)) {
        errors.email = 'Enter a valid email address'
      } else if (db.contacts.some((c) => c.id !== currentId && c.email === record.email)) {
        errors.email = 'A contact with this email already exists'
      }
      return errors
    },
    // Cascade: deleting a contact removes their deals and tasks
    onDelete(db, id) {
      const removedDealIds = new Set(
        db.deals.filter((deal) => deal.contactId === id).map((deal) => deal.id),
      )
      db.deals = db.deals.filter((deal) => deal.contactId !== id)
      db.tasks = db.tasks
        .filter((task) => task.contactId !== id)
        .map((task) => (removedDealIds.has(task.dealId) ? { ...task, dealId: null } : task))
    },
  }),

  deals: defineResource({
    label: 'Deal',
    idPrefix: 'deal',
    writable: ['title', 'contactId', 'value', 'stage', 'expectedCloseDate'],
    required: ['title', 'contactId'],
    defaults: { value: 0, stage: DEAL_STAGES.LEAD, expectedCloseDate: null },
    searchFields: ['title'],
    filterFields: ['stage', 'contactId'],
    nullable: ['expectedCloseDate'],
    numeric: ['value'],
    enums: { stage: Object.values(DEAL_STAGES) },
    refs: { contactId: 'contacts' },
    defaultSort: { field: 'createdAt', order: 'desc' },
    validate(record) {
      const errors = {}
      if (!Number.isFinite(record.value) || record.value < 0) {
        errors.value = 'Value must be a positive number'
      }
      return errors
    },
    // Tasks linked to a deleted deal stay, but lose the link
    onDelete(db, id) {
      db.tasks = db.tasks.map((task) => (task.dealId === id ? { ...task, dealId: null } : task))
    },
  }),

  tasks: defineResource({
    label: 'Task',
    idPrefix: 'task',
    writable: ['title', 'description', 'contactId', 'dealId', 'dueDate', 'priority', 'status'],
    required: ['title'],
    defaults: {
      description: '',
      contactId: null,
      dealId: null,
      dueDate: null,
      priority: TASK_PRIORITY.MEDIUM,
      status: TASK_STATUS.TODO,
    },
    searchFields: ['title', 'description'],
    filterFields: ['status', 'priority', 'contactId', 'dealId'],
    nullable: ['contactId', 'dealId', 'dueDate'],
    enums: {
      status: Object.values(TASK_STATUS),
      priority: Object.values(TASK_PRIORITY),
    },
    refs: { contactId: 'contacts', dealId: 'deals' },
    defaultSort: { field: 'dueDate', order: 'asc' },
  }),
}

/* ---------- helpers ---------- */

/** Keeps only writable fields and normalises values. */
function sanitize(config, input = {}) {
  const output = {}
  for (const field of config.writable) {
    if (!(field in input)) continue
    let value = input[field]
    if (typeof value === 'string') value = value.trim()
    if (value === '' && config.nullable.includes(field)) value = null
    if (field === 'email' && typeof value === 'string') value = value.toLowerCase()
    if (config.numeric.includes(field) && value !== null && value !== '') value = Number(value)
    output[field] = value
  }
  return output
}

/** Throws a 422 with per-field messages when the record is invalid. */
function validate(config, record, db, currentId) {
  const errors = {}

  for (const field of config.required) {
    const value = record[field]
    if (value === undefined || value === null || value === '') {
      errors[field] = 'This field is required'
    }
  }
  for (const [field, allowed] of Object.entries(config.enums)) {
    if (record[field] != null && !allowed.includes(record[field])) {
      errors[field] = `Must be one of: ${allowed.join(', ')}`
    }
  }
  for (const [field, collection] of Object.entries(config.refs)) {
    const value = record[field]
    if (value && !db[collection].some((item) => item.id === value)) {
      errors[field] = 'Referenced record does not exist'
    }
  }
  const extra = config.validate?.(record, db, currentId) ?? {}
  for (const [field, message] of Object.entries(extra)) {
    if (!errors[field]) errors[field] = message
  }

  if (Object.keys(errors).length > 0) {
    throw new MockHttpError(422, 'Validation failed', errors)
  }
}

function compareValues(a, b) {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), undefined, { sensitivity: 'base' })
}

/* ---------- route handlers ---------- */

function listResource(name, config, params = {}) {
  let result = getDb()[name]

  const search = String(params.search ?? '').trim().toLowerCase()
  if (search) {
    result = result.filter((item) =>
      config.searchFields.some((field) => String(item[field] ?? '').toLowerCase().includes(search)),
    )
  }

  for (const field of config.filterFields) {
    const value = params[field]
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      result = result.filter((item) => String(item[field]) === String(value))
    }
  }

  const sortField = params.sort ?? config.defaultSort.field
  const order = params.sort ? (params.order ?? 'asc') : config.defaultSort.order
  const direction = order === 'desc' ? -1 : 1
  result = [...result].sort((a, b) => compareValues(a[sortField], b[sortField]) * direction)

  // Paginate only when the client asks for it (Kanban needs every deal at once)
  const total = result.length
  const isPaged = params.page !== undefined || params.limit !== undefined
  const limit = isPaged ? Math.max(1, Number(params.limit) || 10) : Math.max(total, 1)
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const page = Math.min(Math.max(1, Number(params.page) || 1), totalPages)

  return {
    status: 200,
    body: {
      data: result.slice((page - 1) * limit, page * limit),
      meta: { total, page, limit, totalPages },
    },
  }
}

function findOrFail(name, config, id) {
  const item = getDb()[name].find((entry) => entry.id === id)
  if (!item) throw new MockHttpError(404, `${config.label} not found`)
  return item
}

function createResource(name, config, body) {
  const db = getDb()
  const record = { ...config.defaults, ...sanitize(config, body) }
  validate(config, record, db, null)

  const now = new Date().toISOString()
  const created = { id: generateId(config.idPrefix), ...record, createdAt: now, updatedAt: now }
  db[name].unshift(created)
  persist()
  return { status: 201, body: { data: created } }
}

function updateResource(name, config, id, body) {
  const db = getDb()
  const existing = findOrFail(name, config, id)
  const merged = { ...existing, ...sanitize(config, body) }
  validate(config, merged, db, id)

  const updated = { ...merged, updatedAt: new Date().toISOString() }
  db[name] = db[name].map((item) => (item.id === id ? updated : item))
  persist()
  return { status: 200, body: { data: updated } }
}

function removeResource(name, config, id) {
  const db = getDb()
  findOrFail(name, config, id)
  db[name] = db[name].filter((item) => item.id !== id)
  config.onDelete?.(db, id)
  persist()
  return { status: 200, body: { data: { id } } }
}

/**
 * The fake "server". Receives a request description, returns { status, body } or throws MockHttpError.
 * @param {{ method: string, url: string, params?: object, data?: object, headers?: object }} request
 */
export function handleRequest({ method, url, params, data, headers }) {
  const verb = String(method).toUpperCase()
  const [resource, id, extra] = String(url).split('?')[0].split('/').filter(Boolean)

  // /auth/* is public (login) or checks the token itself (me)
  if (resource === 'auth') return handleAuthRoute({ verb, action: id, data, headers })

  // Everything else requires a valid token, like a real API
  requireAuth(headers)

  const config = RESOURCES[resource]

  if (!config || extra) throw new MockHttpError(404, `Route not found: ${verb} ${url}`)

  if (!id) {
    if (verb === 'GET') return listResource(resource, config, params)
    if (verb === 'POST') return createResource(resource, config, data)
  } else {
    if (verb === 'GET') return { status: 200, body: { data: findOrFail(resource, config, id) } }
    if (verb === 'PUT' || verb === 'PATCH') return updateResource(resource, config, id, data)
    if (verb === 'DELETE') return removeResource(resource, config, id)
  }

  throw new MockHttpError(405, `Method ${verb} not allowed on ${url}`)
}