import { RouterProvider } from 'react-router-dom'
import AppProviders from '@/app/providers'
import router from '@/app/router'
import ErrorBoundary from '@/components/ErrorBoundary'

export default function App() {
  return (
    // Last line of defence: if anything outside the router crashes, show a recovery screen
    <ErrorBoundary className="min-h-screen">
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>
    </ErrorBoundary>
  )
}