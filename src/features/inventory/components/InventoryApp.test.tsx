import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { InventoryApp } from './InventoryApp'
import type { Product } from '../types'

const STOCKS = [8, 2, 0, 15, 30, 4, 12, 9, 50, 7, 21, 6]

const products: Product[] = STOCKS.map((stock, i) => {
  const n = String(i + 1).padStart(2, '0')
  return {
    id: `p${n}`,
    name: `Producto ${n}`,
    category: i % 2 === 0 ? 'Monitores' : 'Redes',
    price: 100 + i,
    stock,
    supplier: 'Acme',
    sku: `SKU-${n}`,
    lastUpdated: '2026-01-01',
  }
})

function renderApp() {
  return render(<InventoryApp user="admin" theme="light" onToggleTheme={() => {}} onLogout={() => {}} />)
}

function bodyRows() {
  return screen.getAllByRole('row').slice(1)
}

function openRowMenu(name: string, item: string) {
  fireEvent.click(screen.getByRole('button', { name: `Acciones de ${name}` }))
  fireEvent.click(screen.getByRole('menuitem', { name: item }))
}

describe('InventoryApp: productos', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('inventory-products', JSON.stringify(products))
    window.location.hash = '/productos'
  })

  it('pagina el listado con el rango "1-10 de N"', () => {
    renderApp()

    expect(bodyRows()).toHaveLength(10)
    expect(screen.getByText('1-10 de 12')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Página siguiente' }))

    expect(screen.getByText('11-12 de 12')).toBeInTheDocument()
    expect(bodyRows()).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Página siguiente' })).toBeDisabled()
  })

  it('ordena por columna: ascendente, descendente y sin orden', () => {
    renderApp()
    const header = screen.getByRole('columnheader', { name: /Stock/ })

    fireEvent.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'ascending')
    expect(within(bodyRows()[0]).getByText('Producto 03')).toBeInTheDocument()

    fireEvent.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'descending')
    expect(within(bodyRows()[0]).getByText('Producto 09')).toBeInTheDocument()

    fireEvent.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'none')
    expect(within(bodyRows()[0]).getByText('Producto 01')).toBeInTheDocument()
  })

  it('filtra por estado y permite limpiar los filtros', () => {
    renderApp()

    fireEvent.change(screen.getByLabelText('Filtrar por estado'), { target: { value: 'low' } })

    // stock <= 5 y > 0: 2 y 4
    expect(bodyRows()).toHaveLength(2)
    expect(screen.getByText('1-2 de 2')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(screen.getByText('1-10 de 12')).toBeInTheDocument()
  })

  it('edita un producto desde el menú de fila y registra la entrada de stock', async () => {
    renderApp()

    openRowMenu('Producto 01', 'Editar')
    const dialog = screen.getByRole('dialog', { name: 'Editar producto' })
    fireEvent.change(within(dialog).getByLabelText('Stock'), { target: { value: '20' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Guardar cambios' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Producto actualizado')).toBeInTheDocument()
    expect(within(bodyRows()[0]).getByText('20')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Movimientos' }))
    await waitFor(() => expect(screen.getByText('+12 unidades')).toBeInTheDocument())
  })

  it('mantiene abierto el modal de edición mientras haya errores de validación', () => {
    renderApp()

    openRowMenu('Producto 01', 'Editar')
    const dialog = screen.getByRole('dialog', { name: 'Editar producto' })
    fireEvent.change(within(dialog).getByLabelText('Nombre del producto'), { target: { value: '' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Guardar cambios' }))

    expect(within(dialog).getByText('El nombre es obligatorio.')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Editar producto' })).toBeInTheDocument()
  })

  it('ajusta el stock con una salida desde el diálogo y valida el máximo', () => {
    renderApp()

    openRowMenu('Producto 02', 'Ajustar stock') // stock 2
    const dialog = screen.getByRole('dialog', { name: 'Ajustar stock' })
    fireEvent.click(within(dialog).getByRole('radio', { name: 'Salida' }))
    fireEvent.change(within(dialog).getByLabelText('Cantidad'), { target: { value: '5' } })

    expect(within(dialog).getByRole('alert')).toHaveTextContent('No puedes sacar más unidades de las que hay (2).')

    fireEvent.change(within(dialog).getByLabelText('Cantidad'), { target: { value: '2' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Aplicar ajuste' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Salida de stock registrada')).toBeInTheDocument()
    expect(within(bodyRows()[1]).getByText('Agotado')).toBeInTheDocument()
  })

  it('pide confirmación antes de eliminar y Escape la cancela', async () => {
    renderApp()

    openRowMenu('Producto 01', 'Eliminar')
    const confirmation = await screen.findByRole('dialog', { name: 'Eliminar producto' })
    fireEvent.keyDown(confirmation, { key: 'Escape' })
    expect(screen.getByText('Producto 01')).toBeInTheDocument()

    openRowMenu('Producto 01', 'Eliminar')
    const again = await screen.findByRole('dialog', { name: 'Eliminar producto' })
    fireEvent.click(within(again).getByRole('button', { name: 'Eliminar' }))

    await waitFor(() => expect(screen.queryByText('Producto 01')).not.toBeInTheDocument())
    expect(screen.getByText('Producto eliminado')).toBeInTheDocument()
  })

  it('crea un producto desde el modal con la validación existente', () => {
    renderApp()

    fireEvent.click(screen.getByRole('button', { name: 'Nuevo producto' }))
    const dialog = screen.getByRole('dialog', { name: 'Nuevo producto' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Crear producto' }))
    expect(within(dialog).getByText('El nombre es obligatorio.')).toBeInTheDocument()

    fireEvent.change(within(dialog).getByLabelText('Nombre del producto'), { target: { value: 'Teclado nuevo' } })
    fireEvent.change(within(dialog).getByLabelText('Proveedor'), { target: { value: 'Acme' } })
    fireEvent.change(within(dialog).getByLabelText('SKU'), { target: { value: 'SKU-01' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Crear producto' }))
    expect(within(dialog).getByText('Ya existe un producto con este SKU.')).toBeInTheDocument()

    fireEvent.change(within(dialog).getByLabelText('SKU'), { target: { value: 'KEY-77' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Crear producto' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Producto agregado al inventario')).toBeInTheDocument()
    expect(screen.getByText('1-10 de 13')).toBeInTheDocument()
  })
})

describe('InventoryApp: inicio, movimientos e informes', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('inventory-products', JSON.stringify(products))
  })

  it('el inicio resume el inventario y lista los productos con stock bajo', () => {
    window.location.hash = '/inicio'
    renderApp()

    const kpis = screen.getByRole('region', { name: 'Indicadores' })
    expect(within(kpis).getByText('12')).toBeInTheDocument()

    const lowStock = screen.getByRole('region', { name: 'Stock bajo' })
    expect(within(lowStock).getByText('Producto 03')).toBeInTheDocument() // agotado
    expect(within(lowStock).getByText('Producto 02')).toBeInTheDocument()
    expect(within(lowStock).queryByText('Producto 01')).not.toBeInTheDocument()
  })

  it('movimientos muestra el historial, permite filtrar y limpiarlo con confirmación', async () => {
    window.location.hash = '/productos'
    renderApp()

    openRowMenu('Producto 02', 'Ajustar stock')
    fireEvent.click(screen.getByRole('radio', { name: 'Salida' }))
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar ajuste' }))

    fireEvent.click(screen.getByRole('link', { name: 'Movimientos' }))
    await screen.findByRole('heading', { name: 'Movimientos', level: 1 })
    const table = screen.getByRole('table')
    expect(within(table).getByText('Salida de stock')).toBeInTheDocument()
    expect(within(table).getByText('Producto 02')).toBeInTheDocument()
    expect(within(table).getByText('-1 unidades')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filtrar por tipo'), { target: { value: 'stock_in' } })
    expect(screen.getByText('Sin resultados')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtro' }))

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar historial' }))
    const confirmation = await screen.findByRole('dialog', { name: 'Limpiar historial' })
    fireEvent.click(within(confirmation).getByRole('button', { name: 'Limpiar' }))

    await waitFor(() => expect(screen.getByText('Sin movimientos todavía')).toBeInTheDocument())
  })

  it('informes muestra los cuatro gráficos', () => {
    window.location.hash = '/informes'
    renderApp()

    for (const title of [
      'Productos con más stock',
      'Valor por categoría',
      'Distribución por categoría',
      'Valor por producto',
    ]) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    }
  })
})
