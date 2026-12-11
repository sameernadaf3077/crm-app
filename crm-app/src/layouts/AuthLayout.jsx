import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { Spinner } from '@/components/ui'
import { APP_NAME } from '@/utils/constants'

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4">
      <h1 className="mb-6 text-3xl font-bold text-brand-600">{APP_NAME}</h1>
      <main className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        {/* LoginPage is a lazy chunk, so it needs a Suspense boundary */}
        <Suspense
          fallback={
            <div className="flex justify-center py-10">
              <Spinner size="lg" label="Loading" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}