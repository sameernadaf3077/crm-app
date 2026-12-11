import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { Bell, ChevronDown, LogOut, Menu, Settings, User } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar } from '@/components/ui'
import useAuth from '@/features/auth/useAuth'
import { toggleSidebar } from '@/features/ui/uiSlice'
import useClickOutside from '@/hooks/useClickOutside'
import { ROLE_LABELS, ROUTES } from '@/utils/constants'
import { ACCOUNT_ITEMS, DEV_ITEMS, NAV_ITEMS } from './navItems'

const MENU_ITEM =
  'flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 focus:bg-slate-50 focus:outline-none'

export default function Header() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useClickOutside(menuRef, () => setMenuOpen(false))

  const pageTitle =
    [...NAV_ITEMS, ...DEV_ITEMS, ...ACCOUNT_ITEMS].find((item) => pathname.startsWith(item.to))
      ?.label ?? ''

  const goTo = (path) => {
    setMenuOpen(false)
    navigate(path)
  }

  const handleSignOut = () => {
    setMenuOpen(false)
    logout() // setupAuth clears storage + cache, ProtectedRoute redirects to /login
    toast.success('You have been signed out')
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Open sidebar"
        >
          <Menu size={20} />
        </button>
        <p className="text-sm font-medium text-slate-500">{pageTitle}</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-red-500" />
        </button>

        <div
          className="relative"
          ref={menuRef}
          onKeyDown={(event) => event.key === 'Escape' && setMenuOpen(false)}
        >
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-100"
          >
            <Avatar name={user?.name} size="sm" />
            <span className="hidden text-left sm:block">
              <span className="block text-sm leading-tight font-medium text-slate-900">
                {user?.name}
              </span>
              <span className="block text-xs leading-tight text-slate-500">
                {ROLE_LABELS[user?.role]}
              </span>
            </span>
            <ChevronDown size={16} className="text-slate-400" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
            >
              <div className="border-b border-slate-100 px-4 py-2">
                <p className="text-sm font-medium text-slate-900">{user?.name}</p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => goTo(ROUTES.PROFILE)}
                className={MENU_ITEM}
              >
                <User size={16} aria-hidden="true" /> Profile
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => goTo(ROUTES.SETTINGS)}
                className={MENU_ITEM}
              >
                <Settings size={16} aria-hidden="true" /> Settings
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 focus:bg-red-50 focus:outline-none"
              >
                <LogOut size={16} aria-hidden="true" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}