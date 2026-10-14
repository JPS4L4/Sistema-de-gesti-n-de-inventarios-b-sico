import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Product } from '../types'
import { InventoryForm } from './InventoryForm'

const existing: Product = {
  id: 'prod-001',
  name: 'Laptop',
  category: 'Computadoras',
  price: 1000,
  stock: 3,
  supplier: 'Acme',
  sku: 'LAP-001',
  lastUpdated: '2026-01-01',
}

describe('InventoryForm', () => {
  it('no envía un formulario vacío y muestra los errores por campo', () => {
    const onAdd = vi.fn()
    render(<InventoryForm products={[existing]} onAdd={onAdd} />)

    fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Ej. MacBook Pro 14')).toHaveAttribute('aria-invalid', 'true')
  })

  it('rechaza un SKU duplicado y envía cuando los datos son válidos', () => {
    const onAdd = vi.fn()
    render(<InventoryForm products={[existing]} onAdd={onAdd} />)

    fireEvent.change(screen.getByPlaceholderText('Ej. MacBook Pro 14'), { target: { value: 'Monitor' } })
    fireEvent.change(screen.getByPlaceholderText('Nombre del proveedor'), { target: { value: 'Acme' } })
    const sku = screen.getByPlaceholderText('Código único de inventario')
    fireEvent.change(sku, { target: { value: 'lap-001' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByText('Ya existe un producto con este SKU.')).toBeInTheDocument()

    fireEvent.change(sku, { target: { value: 'MON-002' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }))

    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd.mock.calls[0][0]).toMatchObject({ name: 'Monitor', sku: 'MON-002' })
  })
})
