import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeftRight,
  BarChart3,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Moon,
  Package,
  RotateCcw,
  Search,
  Sun,
  Warehouse,
  X,
} from 'lucide-react'
import { Menu, MenuItem, MenuLabel, MenuSeparator } from '../ui/Menu'
import type { Page } from './useHashRoute'

interface NavItem {
  page: Page
  label: string
  icon: typeof Package
}

const NAV: NavItem[] = [
  { page: 'inicio', label: 'Inicio', icon: LayoutDashboard },
  { page: 'productos', label: 'Productos', icon: Package },
  { page: 'movimientos', label: 'Movimientos', icon: ArrowLeftRight },
  { page: 'informes', label: 'Informes', icon: BarChart3 },
]

interface AppShellProps {
  page: Page
  query: string
  onQueryChange: (value: string) => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  user: string
  onLogout: () => void
  onResetDemo: () => void
  children: ReactNode
}

export function AppShell({
  page,
  query,
  onQueryChange,
  theme,
  onToggleTheme,
  user,
  onLogout,
  onResetDemo,
  children,
}: AppShellProps) {
  const [navOpen, setNavOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const sidebarRef = useRef<HTMLElement>(null)

  const pageLabel = NAV.find((item) => item.page === page)?.label ?? 'Inicio'

  useEffect(() => {
    document.title = `${pageLabel} · Bodega`
  }, [pageLabel])

  // Mobile drawer: move focus in on open, Esc closes and returns focus to the button
  useEffect(() => {
    if (!navOpen) return
    sidebarRef.current?.querySelector<HTMLElement>('a')?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setNavOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [navOpen])

  const isDark = theme === 'dark'
  const themeLabel = isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'

  return (
    <div className="shell">
      <button type="button" className="skip-link" onClick={() => mainRef.current?.focus()}>
        Saltar al contenido
      </button>

      <aside ref={sidebarRef} id="navegacion" className="sidebar" data-open={navOpen} aria-label="Navegación principal">
        <div className="sidebar__head">
          <div className="brand">
            <span className="brand__mark">
              <Warehouse size={18} aria-hidden="true" />
            </span>
            <span className="brand__name">Bodega</span>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--icon btn--sm sidebar__close"
            onClick={() => {
              setNavOpen(false)
              menuButtonRef.current?.focus()
            }}
            aria-label="Cerrar menú"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <nav>
          <ul className="nav">
            {NAV.map(({ page: target, label, icon: Icon }) => (
              <li key={target}>
                <a
                  href={`#/${target}`}
                  className="nav__link"
                  aria-current={page === target ? 'page' : undefined}
                  onClick={() => setNavOpen(false)}
                >
                  <Icon size={18} aria-hidden="true" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div className="sidebar-scrim" data-open={navOpen} onClick={() => setNavOpen(false)} aria-hidden="true" />

      <div className="shell__main">
        <header className="topbar">
          <button
            ref={menuButtonRef}
            type="button"
            className="btn btn--ghost btn--icon topbar__menu"
            onClick={() => setNavOpen(true)}
            aria-label="Abrir menú"
            aria-expanded={navOpen}
            aria-controls="navegacion"
          >
            <MenuIcon size={20} aria-hidden="true" />
          </button>

          <div className="search" role="search">
            <Search size={16} aria-hidden="true" className="search__icon" />
            <input
              type="search"
              className="input search__input"
              placeholder="Buscar productos"
              aria-label="Buscar productos por nombre, SKU, categoría o proveedor"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
            />
          </div>

          <div className="topbar__actions">
            <button type="button" className="btn btn--ghost btn--icon" onClick={onToggleTheme} aria-label={themeLabel}>
              {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
            <Menu
              label="Menú de usuario"
              triggerClassName="user-trigger"
              trigger={
                <>
                  <span className="avatar" aria-hidden="true">
                    {user.charAt(0).toUpperCase()}
                  </span>
                  <span className="user-trigger__name">{user}</span>
                  <ChevronDown size={14} aria-hidden="true" />
                </>
              }
            >
              <MenuLabel>
                Sesión iniciada como <strong>{user}</strong>
              </MenuLabel>
              <MenuSeparator />
              <MenuItem
                onSelect={onToggleTheme}
                icon={isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
              >
                {isDark ? 'Modo claro' : 'Modo oscuro'}
              </MenuItem>
              <MenuItem onSelect={onResetDemo} icon={<RotateCcw size={16} aria-hidden="true" />}>
                Restablecer datos de demostración
              </MenuItem>
              <MenuSeparator />
              <MenuItem onSelect={onLogout} icon={<LogOut size={16} aria-hidden="true" />}>
                Cerrar sesión
              </MenuItem>
            </Menu>
          </div>
        </header>

        <main ref={mainRef} id="contenido" className="page" tabIndex={-1}>
          <div key={page} className="page__inner">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
