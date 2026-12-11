/** Central route paths. Never hardcode '/contacts' in components. */
export const ROUTES = {
  ROOT: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  CONTACTS: '/contacts',
  DEALS: '/deals',
  TASKS: '/tasks',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  UI_KIT: '/ui-kit',
  API_LAB: '/api-lab',
}

/** Deal pipeline stages. Order matters: it drives the Kanban columns. */
export const DEAL_STAGES = {
  LEAD: 'lead',
  QUALIFIED: 'qualified',
  PROPOSAL: 'proposal',
  WON: 'won',
  LOST: 'lost',
}

export const DEAL_STAGE_LABELS = {
  [DEAL_STAGES.LEAD]: 'Lead',
  [DEAL_STAGES.QUALIFIED]: 'Qualified',
  [DEAL_STAGES.PROPOSAL]: 'Proposal',
  [DEAL_STAGES.WON]: 'Won',
  [DEAL_STAGES.LOST]: 'Lost',
}

export const CONTACT_STATUS = {
  LEAD: 'lead',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
}

export const TASK_STATUS = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
}

export const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
}

/** TanStack Query keys. One place = no typos = reliable cache invalidation. */
export const QUERY_KEYS = {
  CONTACTS: 'contacts',
  DEALS: 'deals',
  TASKS: 'tasks',
  DASHBOARD: 'dashboard',
  CURRENT_USER: 'currentUser',
}

/** localStorage keys, namespaced to avoid collisions with other apps on localhost. */
export const STORAGE_KEYS = {
  DB: 'crm:db',
  SESSION: 'crm:session',
  THEME: 'crm:theme',
  MOCK_SETTINGS: 'crm:mock-settings',
  LANDING_PAGE: 'crm:landing-page',
}

export const USER_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  SALES: 'sales',
}

export const ROLE_LABELS = {
  [USER_ROLES.ADMIN]: 'Admin',
  [USER_ROLES.MANAGER]: 'Manager',
  [USER_ROLES.SALES]: 'Sales Rep',
}

export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Pulse CRM'