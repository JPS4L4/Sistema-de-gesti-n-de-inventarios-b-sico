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

// The submit button lives in the dialog footer in the app; here it targets the form by id
function renderForm(props: Partial<React.ComponentProps<typeof InventoryForm>> & { onSubmit: () => void }) {
  render(
    <>
      <InventoryForm formId="product-form" products={[existing]} {...props} />
      <button type="submit" form="product-form">
        Guardar
      </button>
    </>
  )
}

describe('InventoryForm', () => {
  it('no envía un formulario vacío, muestra los errores por campo y enfoca el primero', () => {
    const onSubmit = vi.fn()
    renderForm({ onSubmit })

    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre del producto')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Nombre del producto')).toHaveFocus()
  })

  it('rechaza un SKU duplicado y envía cuando los datos son válidos', () => {
    const onSubmit = vi.fn()
    renderForm({ onSubmit })

    fireEvent.change(screen.getByLabelText('Nombre del producto'), { target: { value: 'Monitor' } })
    fireEvent.change(screen.getByLabelText('Proveedor'), { target: { value: 'Acme' } })
    const sku = screen.getByLabelText('SKU')
    fireEvent.change(sku, { target: { value: 'lap-001' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('Ya existe un producto con este SKU.')).toBeInTheDocument()

    fireEvent.change(sku, { target: { value: 'MON-002' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ name: 'Monitor', sku: 'MON-002' })
  })

  it('al editar parte de los datos del producto y permite conservar su propio SKU', () => {
    const onSubmit = vi.fn()
    renderForm({ onSubmit, initial: existing })

    expect(screen.getByLabelText('Nombre del producto')).toHaveValue('Laptop')
    expect(screen.getByLabelText('Stock')).toHaveValue(3)

    fireEvent.change(screen.getByLabelText('Stock'), { target: { value: '10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ sku: 'LAP-001', stock: 10 })
  })
})
