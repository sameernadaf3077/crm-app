// import { useEffect } from 'react'
// import { NavLink } from 'react-router-dom'
// import { useDispatch, useSelector } from 'react-redux'
// import { Sparkles, X } from 'lucide-react'
// import { closeSidebar } from '@/features/ui/uiSlice'
// import { cn } from '@/utils/cn'
// import { APP_NAME } from '@/utils/constants'
// import { DEV_ITEMS, NAV_ITEMS } from './navItems'

// function NavSection({ title, items, onNavigate }) {
//   return (
//     <div>
//       {title && (
//         <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
//           {title}
//         </p>
//       )}
//       <ul className="space-y-1">
//         {items.map(({ label, to, icon: Icon }) => (
//           <li key={to}>
//             <NavLink
//               to={to}
//               onClick={onNavigate}
//               className={({ isActive }) =>
//                 cn(
//                   'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
//                   isActive
//                     ? 'bg-brand-600 text-white shadow-sm'
//                     : 'text-slate-300 hover:bg-slate-800 hover:text-white',
//                 )
//               }
//             >
//               <Icon size={18} aria-hidden="true" />
//               {label}
//             </NavLink>
//           </li>
//         ))}
//       </ul>
//     </div>
//   )
// }

// export default function Sidebar() {
//   const dispatch = useDispatch()
//   const isOpen = useSelector((state) => state.ui.sidebarOpen)

//   // Escape closes the mobile drawer
//   useEffect(() => {
//     if (!isOpen) return
//     const handleKeyDown = (event) => {
//       if (event.key === 'Escape') dispatch(closeSidebar())
//     }
//     document.addEventListener('keydown', handleKeyDown)
//     return () => document.removeEventListener('keydown', handleKeyDown)
//   }, [isOpen, dispatch])

//   const handleNavigate = () => dispatch(closeSidebar())

//   return (
//     <>
//       {isOpen && (
//         <div
//           className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
//           onClick={handleNavigate}
//           aria-hidden="true"
//         />
//       )}

//       <aside
//         className={cn(
//           'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-slate-100 transition-transform duration-200',
//           'lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
//           isOpen ? 'translate-x-0' : '-translate-x-full',
//         )}
//       >
//         <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-5">
//           <div className="flex items-center gap-2 text-lg font-bold">
//             <span className="rounded-lg bg-brand-600 p-1.5">
//               <Sparkles size={16} aria-hidden="true" />
//             </span>
//             {APP_NAME}
//           </div>
//           <button
//             type="button"
//             className="rounded-md p-1 text-slate-400 hover:text-white lg:hidden"
//             onClick={handleNavigate}
//             aria-label="Close sidebar"
//           >
//             <X size={20} />
//           </button>
//         </div>

//         <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Main">
//           <NavSection title="Workspace" items={NAV_ITEMS} onNavigate={handleNavigate} />
//           <NavSection title="Developer" items={DEV_ITEMS} onNavigate={handleNavigate} />
//         </nav>

//         <div className="border-t border-slate-800 px-5 py-4 text-xs text-slate-500">
//           v0.2.0 &middot; Day 2 build
//         </div>
//       </aside>
//     </>
//   )
// }

import { useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Sparkles, X } from 'lucide-react'
import useAuth from '@/features/auth/useAuth'
import { closeSidebar } from '@/features/ui/uiSlice'
import { cn } from '@/utils/cn'
import { APP_NAME } from '@/utils/constants'
import { DEV_ITEMS, NAV_ITEMS } from './navItems'

function NavSection({ title, items, onNavigate }) {
  return (
    <div>
      {title && (
        <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
          {title}
        </p>
      )}
      <ul className="space-y-1">
        {items.map(({ label, to, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white',
                )
              }
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Sidebar() {
  const dispatch = useDispatch()
  const isOpen = useSelector((state) => state.ui.sidebarOpen)
  const { hasRole } = useAuth()

  // Day 4: only show developer tools to roles allowed to see them
  const visibleDevItems = DEV_ITEMS.filter((item) => hasRole(item.roles))

  // Escape closes the mobile drawer
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') dispatch(closeSidebar())
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, dispatch])

  const handleNavigate = () => dispatch(closeSidebar())

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={handleNavigate}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-slate-100 transition-transform duration-200',
          'lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-2 text-lg font-bold">
            <span className="rounded-lg bg-brand-600 p-1.5">
              <Sparkles size={16} aria-hidden="true" />
            </span>
            {APP_NAME}
          </div>
          <button
            type="button"
            className="rounded-md p-1 text-slate-400 hover:text-white lg:hidden"
            onClick={handleNavigate}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Main">
          <NavSection title="Workspace" items={NAV_ITEMS} onNavigate={handleNavigate} />
          {visibleDevItems.length > 0 && (
            <NavSection title="Developer" items={visibleDevItems} onNavigate={handleNavigate} />
          )}
        </nav>

        <div className="border-t border-slate-800 px-5 py-4 text-xs text-slate-500">
          v0.4.0 &middot; Day 4 build
        </div>
      </aside>
    </>
  )
}