import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import LoginPage from '@/pages/LoginPage'
import DashboardPage from '@/pages/DashboardPage'
import ContactsPage from '@/pages/ContactsPage'
import DealsPage from '@/pages/DealsPage'
import TasksPage from '@/pages/TasksPage'
import NotFoundPage from '@/pages/NotFoundPage'
import RouteErrorPage from '@/pages/RouteErrorPage'
import { DEV_ITEMS } from '@/components/layout/navItems'
import UiKitPage from '@/pages/UiKitPage'
import ApiLabPage from '@/pages/ApiLabPage'

/**
 * Day 4 will wrap DashboardLayout in a ProtectedRoute.
 * Day 10 will convert page imports to React.lazy for code splitting.
 */
const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    errorElement: <RouteErrorPage />,
    children: [{ path: ROUTES.LOGIN, element: <LoginPage /> }],
  },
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
      { path: 'ui-kit', element: <UiKitPage /> },
      { path: 'api-lab', element: <ApiLabPage /> }  
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])

export default router