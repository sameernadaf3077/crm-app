// import { Outlet, Link } from "react-router-dom";

// function DashboardLayout() {
//   return (
//     <div>
//       <h1>CRM Dashboard</h1>

//       <nav>
//         <Link to="/dashboard">Dashboard</Link> {" | "}
//         <Link to="/contacts">Contacts</Link> {" | "}
//         <Link to="/deals">Deals</Link> {" | "}
//         <Link to="/tasks">Tasks</Link>
//       </nav>

//       <hr />

//       <Outlet />
//     </div>
//   );
// }

// export default DashboardLayout;
// // ******************

import { NavLink, Outlet } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Header from '@/components/layout/Header'
import Sidebar from '@/components/layout/Sidebar'
import { LayoutDashboard, Users, Briefcase, CheckSquare, Menu, X } from 'lucide-react'
import { closeSidebar, toggleSidebar } from '@/features/ui/uiSlice'
import { APP_NAME, ROUTES } from '@/utils/constants'

// Data-driven navigation: adding a page = adding one object here
const NAV_ITEMS = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'Contacts', to: ROUTES.CONTACTS, icon: Users },
  { label: 'Deals', to: ROUTES.DEALS, icon: Briefcase },
  { label: 'Tasks', to: ROUTES.TASKS, icon: CheckSquare },
]

export default function DashboardLayout() {
  const dispatch = useDispatch()
  const sidebarOpen = useSelector((state) => state.ui.sidebarOpen)

  return(
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"  
          onClick={() => dispatch(closeSidebar())}
          aria-hidden="true"
        />
      )}


      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-slate-900 text-slate-100 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5 text-xl font-bold">
          {APP_NAME}
          <button
            className="lg:hidden"
            onClick={() => dispatch(closeSidebar())}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="mt-4 space-y-1 px-3">
          {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => dispatch(closeSidebar())}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
          <button
            className="rounded-md p-2 hover:bg-slate-100 lg:hidden"
            onClick={() => dispatch(toggleSidebar())}
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>
          <span className="text-sm text-slate-500">Welcome back 👋</span>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
      
    </div>
  )
}