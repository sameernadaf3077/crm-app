import { useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { Bell, ChevronDown, LogOut, Menu, User } from 'lucide-react'
import { toast } from 'sonner'
import { toggleSidebar } from '@/features/ui/uiSlice'
import useClickOutside from '@/hooks/useClickOutside'
import { Avatar } from '@/components/ui'
import { DEV_ITEMS, NAV_ITEMS } from './navItems'

// Temporary mock. Day 4 replaces this with the user from the auth slice.
const MOCK_USER = { name: 'Alex Morgan', email: 'alex@pulsecrm.dev', role: 'Admin' }

export default function Header() {
  const dispatch = useDispatch()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useClickOutside(menuRef, () => setMenuOpen(false))

  const pageTitle =
    [...NAV_ITEMS, ...DEV_ITEMS].find((item) => pathname.startsWith(item.to))?.label ?? ''

  const handleSignOut = () => {
    setMenuOpen(false)
    toast.info('Real logout arrives on Day 4')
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
            <Avatar name={MOCK_USER.name} size="sm" />
            <span className="hidden text-left sm:block">
              <span className="block text-sm leading-tight font-medium text-slate-900">
                {MOCK_USER.name}
              </span>
              <span className="block text-xs leading-tight text-slate-500">{MOCK_USER.role}</span>
            </span>
            <ChevronDown size={16} className="text-slate-400" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
            >
              <div className="border-b border-slate-100 px-4 py-2">
                <p className="text-sm font-medium text-slate-900">{MOCK_USER.name}</p>
                <p className="truncate text-xs text-slate-500">{MOCK_USER.email}</p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false)
                  toast.info('Profile page arrives on Day 10')
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                <User size={16} aria-hidden="true" /> Profile
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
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