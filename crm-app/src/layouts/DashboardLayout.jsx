import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import ErrorBoundary from '@/components/ErrorBoundary'
import Header from '@/components/layout/Header'
import PageFallback from '@/components/layout/PageFallback'
import Sidebar from '@/components/layout/Sidebar'

export default function DashboardLayout() {
  const { pathname } = useLocation()
  const mainRef = useRef(null)
  const previousPath = useRef(pathname)

  // After navigating, move focus to the content so keyboard and screen-reader users start at
  // the top of the new page instead of on the link they just clicked. Skipped on first load,
  // otherwise the skip link below would never be the first Tab stop.
  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      mainRef.current?.focus({ preventScroll: true })
    }
  }, [pathname])

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Visible only while focused: the first thing a keyboard user can Tab to */}
      <a
        href="#main-content"
        onClick={(event) => {
          event.preventDefault() // a real hash change would confuse the router
          mainRef.current?.focus()
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className="flex-1 p-4 focus:outline-none sm:p-6 lg:p-8"
        >
          <div className="mx-auto w-full max-w-7xl">
            {/* Boundary outside Suspense: it also catches failed chunk loads. The sidebar and
                header stay usable even when a page crashes. */}
            <ErrorBoundary resetKey={pathname}>
              <Suspense fallback={<PageFallback />}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  )
}