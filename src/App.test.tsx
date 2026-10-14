import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import type { Product } from './features/inventory/types'

const products: Product[] = [
  {
    id: 'p1',
    name: 'Laptop Pro',
    category: 'Computadoras',
    price: 1200,
    stock: 8,
    supplier: 'Acme',
    sku: 'LAP-001',
    lastUpdated: '2026-01-01',
  },
]

function login(user = 'admin', password = '1234') {
  fireEvent.change(screen.getByLabelText('Usuario'), { target: { value: user } })
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: password } })
  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('App: acceso y navegación', () => {
  beforeEach(() => {
    sessionStorage.clear()
    localStorage.clear()
    localStorage.setItem('inventory-products', JSON.stringify(products))
    localStorage.setItem('inventory-theme', 'light')
    window.location.hash = ''
  })

  it('muestra solo el login mientras no hay sesión', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Productos' })).not.toBeInTheDocument()
    expect(screen.queryByRole('main')).toBeInTheDocument() // el panel del login
    expect(screen.queryByRole('search')).not.toBeInTheDocument()
  })

  it('rechaza credenciales incorrectas con un mensaje accesible', () => {
    render(<App />)

    login('admin', 'mal')

    expect(screen.getByRole('alert')).toHaveTextContent('Usuario o contraseña incorrectos.')
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByRole('search')).not.toBeInTheDocument()
  })

  it('entra con admin/1234 y cierra sesión desde el menú de usuario', () => {
    render(<App />)

    login()

    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('search')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Menú de usuario' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Cerrar sesión' }))

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(sessionStorage.getItem('inventory-session')).toBeNull()
  })

  it('mantiene la sesión al recargar (misma pestaña)', () => {
    sessionStorage.setItem('inventory-session', 'admin')
    render(<App />)

    expect(screen.getByRole('link', { name: 'Productos' })).toBeInTheDocument()
  })

  it('navega entre secciones con la barra lateral y marca la actual', async () => {
    sessionStorage.setItem('inventory-session', 'admin')
    render(<App />)

    fireEvent.click(screen.getByRole('link', { name: 'Informes' }))

    await waitFor(() => expect(screen.getByRole('link', { name: 'Informes' })).toHaveAttribute('aria-current', 'page'))
    expect(screen.getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current')
  })

  it('al buscar desde la barra superior lleva a Productos', async () => {
    sessionStorage.setItem('inventory-session', 'admin')
    render(<App />)

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'lap' } })

    await waitFor(() => expect(screen.getByRole('link', { name: 'Productos' })).toHaveAttribute('aria-current', 'page'))
  })

  it('alterna el tema y lo persiste', () => {
    sessionStorage.setItem('inventory-session', 'admin')
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Cambiar a modo oscuro' }))

    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('inventory-theme')).toBe('dark')
  })
})
