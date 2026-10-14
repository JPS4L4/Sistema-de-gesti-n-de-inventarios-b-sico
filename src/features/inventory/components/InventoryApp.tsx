import { useMemo, useState } from 'react'
import { InventoryForm } from './InventoryForm'
import { InventoryStats } from './InventoryStats'
import { InventoryTable } from './InventoryTable'
import { useInventory } from '../hooks/useInventory'
import { ToastContainer } from './ToastContainer'
import { useToast } from '../hooks/useToast'
import { ConfirmDialog } from './confirmDialog'
import { useConfirm } from '../hooks/useConfirm'
import { useExportCSV } from '../hooks/useExportCSV'
import { MovementHistory } from './MovementHistory'
import { useMovementHistory } from '../hooks/useMovementHistory'
import { planEditMovements } from '../editMovements'
import { AppShell } from '../../../components/shell/AppShell'
import { useHashRoute } from '../../../components/shell/useHashRoute'

interface InventoryAppProps {
  user: string
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onLogout: () => void
}

export function InventoryApp({ user, theme, onToggleTheme, onLogout }: InventoryAppProps) {
  const { products, summary, isLoading, error, addProduct, updateProduct, updateStock, removeProduct, resetProducts } =
    useInventory()
  const { page, navigate } = useHashRoute()
  const [showForm, setShowForm] = useState(false)
  const [query, setQuery] = useState('')
  const { toasts, addToast, removeToast } = useToast()
  const { dialog, confirm, accept, cancel } = useConfirm()
  const { exportProducts } = useExportCSV()
  const { movements, record, clearHistory, timeAgo, MOVEMENT_ICONS } = useMovementHistory()

  const filteredProducts = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.supplier.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    )
  }, [products, query])

  function handleQueryChange(value: string) {
    setQuery(value)
    if (value && page !== 'productos') navigate('productos')
  }

  async function handleResetDemo() {
    const ok = await confirm('Se descartarán los cambios y se cargarán de nuevo los productos de demostración.', {
      title: 'Restablecer datos de demostración',
      confirmLabel: 'Restablecer',
    })
    if (!ok) return
    resetProducts()
    addToast('Datos de demostración restablecidos', 'success')
  }

  function handleAddProduct(data: Parameters<typeof addProduct>[0]) {
    addProduct(data)
    setShowForm(false)
    record('add', 'nuevo', data.name, `Agregado con stock inicial: ${data.stock}`)
    addToast('Producto agregado al inventario', 'success')
  }

  let content
  if (isLoading) {
    content = <p>Cargando inventario...</p>
  } else if (error) {
    content = <p>{error}</p>
  } else if (page === 'inicio') {
    content = (
      <section>
        <h1>Inicio</h1>
        <p>
          {summary.totalCount} unidades, {summary.lowStockCount} productos con stock bajo.
        </p>
      </section>
    )
  } else if (page === 'productos') {
    content = (
      <section>
        <h1>Productos</h1>
        <button type="button" onClick={() => exportProducts(filteredProducts)}>
          Exportar CSV
        </button>
        <button type="button" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancelar' : 'Nuevo producto'}
        </button>
        {showForm && <InventoryForm products={products} onAdd={handleAddProduct} />}
        <InventoryTable
          products={filteredProducts}
          allProducts={products}
          onAdjustStock={(id, delta) => {
            const product = products.find((p) => p.id === id)
            updateStock(id, delta)
            record(
              delta > 0 ? 'stock_in' : 'stock_out',
              id,
              product?.name ?? id,
              `${delta > 0 ? '+' : ''}${delta} unidades`
            )
            addToast(delta > 0 ? 'Stock aumentado' : 'Stock reducido', 'success')
          }}
          onUpdate={(id, changes) => {
            const product = products.find((p) => p.id === id)
            updateProduct(id, changes)
            if (product) {
              planEditMovements(product, changes).forEach(({ type, detail }) => record(type, id, product.name, detail))
            }
            addToast('Producto actualizado', 'success')
          }}
          onRemove={async (id) => {
            const product = products.find((p) => p.id === id)
            const ok = await confirm(`¿Eliminar "${product?.name}"? Esta acción no se puede deshacer.`)
            if (ok) {
              removeProduct(id)
              record('remove', id, product?.name ?? id, 'Eliminado del inventario')
              addToast('Producto eliminado', 'warning')
            }
          }}
        />
      </section>
    )
  } else if (page === 'movimientos') {
    content = (
      <MovementHistory
        movements={movements}
        onClear={clearHistory}
        onClose={() => navigate('inicio')}
        timeAgo={timeAgo}
        icons={MOVEMENT_ICONS}
      />
    )
  } else {
    content = (
      <section>
        <h1>Informes</h1>
        <InventoryStats summary={summary} products={products} />
      </section>
    )
  }

  return (
    <>
      <AppShell
        page={page}
        query={query}
        onQueryChange={handleQueryChange}
        theme={theme}
        onToggleTheme={onToggleTheme}
        user={user}
        onLogout={onLogout}
        onResetDemo={handleResetDemo}
      >
        {content}
      </AppShell>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      {dialog && (
        <ConfirmDialog
          message={dialog.message}
          title={dialog.title}
          confirmLabel={dialog.confirmLabel}
          onConfirm={accept}
          onCancel={cancel}
        />
      )}
    </>
  )
}
