import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { EllipsisVertical, Pencil, Trash2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import { DEAL_STAGE_META, DEAL_STAGE_ORDER } from './DealStage'

const MENU_WIDTH = 208 // w-52
const MENU_ITEM =
  'flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 focus:bg-slate-50 focus:outline-none'

/**
 * Three-dot menu: "Move to <stage>", Edit, Delete. This is the keyboard/touch alternative
 * to drag-and-drop, so every action available by dragging is available here too.
 * Rendered in a portal because the board's overflow would clip an absolutely positioned menu.
 */
export default function DealCardMenu({ deal, canUpdate, canDelete, onMove, onEdit, onDelete }) {
  const [position, setPosition] = useState(null) // null = closed, otherwise { left, top|bottom, maxHeight }
  const buttonRef = useRef(null)
  const menuRef = useRef(null)
  const isOpen = position !== null

  const close = () => setPosition(null)

  const open = () => {
    const rect = buttonRef.current.getBoundingClientRect()
    const left = Math.min(
      Math.max(8, rect.right - MENU_WIDTH),
      window.innerWidth - MENU_WIDTH - 8,
    )
    const spaceBelow = window.innerHeight - rect.bottom
    const spaceAbove = rect.top
    // Open upward when there is little room below and more room above
    if (spaceBelow < 300 && spaceAbove > spaceBelow) {
      setPosition({ left, bottom: window.innerHeight - rect.top + 4, maxHeight: spaceAbove - 12 })
    } else {
      setPosition({ left, top: rect.bottom + 4, maxHeight: spaceBelow - 12 })
    }
  }

  useEffect(() => {
    if (!isOpen) return

    const closeMenu = () => setPosition(null)
    const handleMouseDown = (event) => {
      const insideMenu = menuRef.current?.contains(event.target)
      const onTrigger = buttonRef.current?.contains(event.target)
      if (!insideMenu && !onTrigger) closeMenu()
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeMenu()
        buttonRef.current?.focus()
      }
    }
    // A fixed-position menu would float away from its card when the page scrolls
    const handleScroll = (event) => {
      if (!menuRef.current?.contains(event.target)) closeMenu()
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', closeMenu)
    menuRef.current?.querySelector('[role="menuitem"]')?.focus()

    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', closeMenu)
    }
  }, [isOpen])

  // Arrow keys move focus between items (standard menu behaviour)
  const handleMenuKeyDown = (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const items = [...menuRef.current.querySelectorAll('[role="menuitem"]')]
    const index = items.indexOf(document.activeElement)
    const step = event.key === 'ArrowDown' ? 1 : -1
    items[(index + step + items.length) % items.length]?.focus()
  }

  const choose = (action) => {
    close()
    action()
  }

  if (!canUpdate && !canDelete) return null

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={isOpen ? close : open}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Actions for ${deal.title}`}
        className="-mt-1 -mr-1 shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <EllipsisVertical size={16} aria-hidden="true" />
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={`Actions for ${deal.title}`}
            style={position}
            onKeyDown={handleMenuKeyDown}
            className="fixed z-50 w-52 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
          >
            {canUpdate && (
              <>
                <p className="px-3 py-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Move to
                </p>
                {DEAL_STAGE_ORDER.filter((stage) => stage !== deal.stage).map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    role="menuitem"
                    className={MENU_ITEM}
                    onClick={() => choose(() => onMove(deal.id, stage))}
                  >
                    <span
                      aria-hidden="true"
                      className={cn('size-2 rounded-full', DEAL_STAGE_META[stage].dot)}
                    />
                    {DEAL_STAGE_META[stage].label}
                  </button>
                ))}
                <div role="separator" className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  role="menuitem"
                  className={MENU_ITEM}
                  onClick={() => choose(() => onEdit(deal))}
                >
                  <Pencil size={14} aria-hidden="true" /> Edit
                </button>
              </>
            )}
            {canDelete && (
              <button
                type="button"
                role="menuitem"
                className={cn(MENU_ITEM, 'text-red-600 hover:bg-red-50 focus:bg-red-50')}
                onClick={() => choose(() => onDelete(deal))}
              >
                <Trash2 size={14} aria-hidden="true" /> Delete
              </button>
            )}
          </div>,
          document.body,
        )}
    </>
  )
}