import { Briefcase, CheckSquare,FlaskConical, LayoutDashboard, Palette, Users } from 'lucide-react'
import { ROUTES } from '@/utils/constants'

/** Single source of truth for navigation: Sidebar renders it, Header derives the page title. */
export const NAV_ITEMS = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'Contacts', to: ROUTES.CONTACTS, icon: Users },
  { label: 'Deals', to: ROUTES.DEALS, icon: Briefcase },
  { label: 'Tasks', to: ROUTES.TASKS, icon: CheckSquare },
]

export const DEV_ITEMS = [
  { label: 'UI Kit', to: ROUTES.UI_KIT, icon: Palette },
  // { label: 'Flask', to: ROUTES.FLASK, icon: FlaskConical },
  { label: 'API Lab', to: ROUTES.API_LAB, icon: FlaskConical }
]