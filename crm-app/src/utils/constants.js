/** Central route paths. Never hardcode '/contacts' in components. */
export const ROUTES = {
  ROOT: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  CONTACTS: '/contacts',
  DEALS: '/deals',
  TASKS: '/tasks',
  UI_KIT: '/ui-kit',
}

/** Deal pipeline stages. Order matters: it drives the Kanban columns on Day 7. */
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
}

export const USER_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  SALES: 'sales',
}



export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Pulse CRM'