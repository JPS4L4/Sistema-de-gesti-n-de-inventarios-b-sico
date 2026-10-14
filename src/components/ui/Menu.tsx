import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'

interface MenuContextValue {
  close: () => void
}

const MenuContext = createContext<MenuContextValue>({ close: () => {} })

interface MenuProps {
  /** Accessible name of the trigger button */
  label: string
  /** Visible content of the trigger (icon, avatar, text) */
  trigger: ReactNode
  triggerClassName?: string
  align?: 'start' | 'end'
  children: ReactNode
}

const GAP = 6
const EDGE = 8

/**
 * Dropdown menu: the panel is portalled with fixed positioning so scrollable
 * tables never clip it. Arrow keys, Home/End, Esc and outside click are handled.
 */
export function Menu({ label, trigger, triggerClassName = 'btn btn--ghost btn--icon', align = 'end', children }: MenuProps) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  function close(returnFocus = true) {
    setOpen(false)
    setPosition(null)
    if (returnFocus) triggerRef.current?.focus()
  }

  // Place the panel next to the trigger, flipping above when there is no room below
  useLayoutEffect(() => {
    if (!open) return
    const trigger = triggerRef.current
    const panel = panelRef.current
    if (!trigger || !panel) return
    const rect = trigger.getBoundingClientRect()
    const { width, height } = panel.getBoundingClientRect()
    let left = align === 'end' ? rect.right - width : rect.left
    left = Math.max(EDGE, Math.min(left, window.innerWidth - width - EDGE))
    let top = rect.bottom + GAP
    if (top + height > window.innerHeight - EDGE) top = Math.max(EDGE, rect.top - height - GAP)
    setPosition({ top, left })
  }, [open, align])

  // Focus the first item once the panel is placed
  const placed = position !== null
  useEffect(() => {
    if (!open || !placed) return
    panelRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [open, placed])

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      setOpen(false)
      setPosition(null)
    }
    function dismiss() {
      setOpen(false)
      setPosition(null)
    }
    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('resize', dismiss)
    window.addEventListener('scroll', dismiss, true)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('resize', dismiss)
      window.removeEventListener('scroll', dismiss, true)
    }
  }, [open])

  function onPanelKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
    const index = items.indexOf(document.activeElement as HTMLElement)
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        items[(index + 1) % items.length]?.focus()
        break
      case 'ArrowUp':
        event.preventDefault()
        items[(index - 1 + items.length) % items.length]?.focus()
        break
      case 'Home':
        event.preventDefault()
        items[0]?.focus()
        break
      case 'End':
        event.preventDefault()
        items[items.length - 1]?.focus()
        break
      case 'Escape':
        event.preventDefault()
        event.stopPropagation()
        close()
        break
      case 'Tab':
        close(false)
        break
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={triggerClassName}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? close() : setOpen(true))}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && !open) {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        {trigger}
      </button>
      {open &&
        createPortal(
          <div
            ref={panelRef}
            id={menuId}
            className="menu"
            role="menu"
            aria-label={label}
            onKeyDown={onPanelKeyDown}
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              visibility: position ? 'visible' : 'hidden',
            }}
          >
            <MenuContext.Provider value={{ close }}>{children}</MenuContext.Provider>
          </div>,
          document.body
        )}
    </>
  )
}

interface MenuItemProps {
  icon?: ReactNode
  danger?: boolean
  onSelect: () => void
  children: ReactNode
}

export function MenuItem({ icon, danger, onSelect, children }: MenuItemProps) {
  const { close } = useContext(MenuContext)
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      className={danger ? 'menu__item menu__item--danger' : 'menu__item'}
      onClick={() => {
        close()
        onSelect()
      }}
    >
      {icon}
      {children}
    </button>
  )
}

export function MenuSeparator() {
  return <div className="menu__separator" role="separator" />
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return <div className="menu__label">{children}</div>
}
