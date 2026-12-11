import {
  Briefcase,
  CheckSquare,
  FlaskConical,
  LayoutDashboard,
  Palette,
  Users,
} from 'lucide-react'
import { ROUTES, USER_ROLES } from '@/utils/constants'

/** Single source of truth for navigation: Sidebar renders it, Header derives the page title. */
export const NAV_ITEMS = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'Contacts', to: ROUTES.CONTACTS, icon: Users },
  { label: 'Deals', to: ROUTES.DEALS, icon: Briefcase },
  { label: 'Tasks', to: ROUTES.TASKS, icon: CheckSquare },
]

/** `roles` restricts visibility. Keep it in sync with the RoleRoute in router.jsx. */
export const DEV_ITEMS = [
  { label: 'UI Kit', to: ROUTES.UI_KIT, icon: Palette, roles: [USER_ROLES.ADMIN] },
  { label: 'API Lab', to: ROUTES.API_LAB, icon: FlaskConical, roles: [USER_ROLES.ADMIN] },
]

/** Reached from the user menu in the header, not the sidebar. Listed here for page titles. */
export const ACCOUNT_ITEMS = [
  { label: 'Profile', to: ROUTES.PROFILE },
  { label: 'Settings', to: ROUTES.SETTINGS },
]