import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ROUTES, USER_ROLES } from '@/utils/constants'
import ProtectedRoute from '@/components/routing/ProtectedRoute'
import PublicOnlyRoute from '@/components/routing/PublicOnlyRoute'
import RoleRoute from '@/components/routing/RoleRoute'
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import LoginPage from '@/pages/LoginPage'
import DashboardPage from '@/pages/DashboardPage'
import ContactsPage from '@/pages/ContactsPage'
import DealsPage from '@/pages/DealsPage'
import TasksPage from '@/pages/TasksPage'
import UiKitPage from '@/pages/UiKitPage'
import ApiLabPage from '@/pages/ApiLabPage'
import NotFoundPage from '@/pages/NotFoundPage'
import RouteErrorPage from '@/pages/RouteErrorPage'

/**
 * Three route groups, each wrapped by a pathless guard:
 *   PublicOnlyRoute -> /login
 *   ProtectedRoute  -> the whole app shell
 *   RoleRoute       -> admin-only developer tools, inside the shell
 * Day 10 will convert page imports to React.lazy for code splitting.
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
          { index: true, element: <Navigate to={ROUTES.DASHBOARD} replace /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'contacts', element: <ContactsPage /> },
          { path: 'deals', element: <DealsPage /> },
          { path: 'tasks', element: <TasksPage /> },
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