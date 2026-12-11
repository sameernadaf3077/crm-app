import { lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { ROUTES, USER_ROLES } from '@/utils/constants'
import LandingRedirect from '@/components/routing/LandingRedirect'
import ProtectedRoute from '@/components/routing/ProtectedRoute'
import PublicOnlyRoute from '@/components/routing/PublicOnlyRoute'
import RoleRoute from '@/components/routing/RoleRoute'
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import NotFoundPage from '@/pages/NotFoundPage'
import RouteErrorPage from '@/pages/RouteErrorPage'

/**
 * Layouts, guards and the tiny error pages are bundled up front (the shell is needed
 * immediately). Every real page is its own chunk, downloaded the first time it is opened.
 * Suspense boundaries live in the layouts. `lazy()` must be called at module level, never
 * inside a component, or it would create a brand-new component type on every render.
 */
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const ContactsPage = lazy(() => import('@/pages/ContactsPage'))
const DealsPage = lazy(() => import('@/pages/DealsPage'))
const TasksPage = lazy(() => import('@/pages/TasksPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const UiKitPage = lazy(() => import('@/pages/UiKitPage'))
const ApiLabPage = lazy(() => import('@/pages/ApiLabPage'))

/**
 * Three route groups, each wrapped by a pathless guard:
 *   PublicOnlyRoute -> /login
 *   ProtectedRoute  -> the whole app shell
 *   RoleRoute       -> admin-only developer tools, inside the shell
 */
const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <AuthLayout />,
        errorElement: <RouteErrorPage />,
        children: [{ path: ROUTES.LOGIN, element: <LoginPage /> }],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: ROUTES.ROOT,
        element: <DashboardLayout />,
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, element: <LandingRedirect /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'contacts', element: <ContactsPage /> },
          { path: 'deals', element: <DealsPage /> },
          { path: 'tasks', element: <TasksPage /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: 'settings', element: <SettingsPage /> },
          {
            element: <RoleRoute allowedRoles={[USER_ROLES.ADMIN]} />,
            children: [
              { path: 'ui-kit', element: <UiKitPage /> },
              { path: 'api-lab', element: <ApiLabPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])

export default router