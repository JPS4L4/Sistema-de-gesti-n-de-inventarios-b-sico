import { useState } from 'react'
import { HomePage } from './HomePage'
import { MovementsPage } from './MovementsPage'
import { ReportsPage } from './ReportsPage'
import { ProductsPage } from './ProductsPage'
import { AlertTriangle } from 'lucide-react'
import { useInventory } from '../hooks/useInventory'
import { ToastContainer } from './ToastContainer'
import { useToast } from '../hooks/useToast'
import { ConfirmDialog } from './confirmDialog'
import { useConfirm } from '../hooks/useConfirm'
import { useExportCSV } from '../hooks/useExportCSV'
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
  const [query, setQuery] = useState('')
  const { toasts, addToast, removeToast } = useToast()
  const { dialog, confirm, accept, cancel } = useConfirm()
  const { exportProducts } = useExportCSV()
  const { movements, record, clearHistory, timeAgo, MOVEMENT_LABELS } = useMovementHistory()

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

  async function handleClearHistory() {
    const ok = await confirm('Se borrarán todos los movimientos registrados en esta sesión.', {
      title: 'Limpiar historial',
      confirmLabel: 'Limpiar',
    })
    if (!ok) return
    clearHistory()
    addToast('Historial limpiado', 'success')
  }

  function handleAddProduct(data: Parameters<typeof addProduct>[0]) {
    addProduct(data)
    record('add', 'nuevo', data.name, `Agregado con stock inicial: ${data.stock}`)
    addToast('Producto agregado al inventario', 'success')
  }

  let content
  if (isLoading) {
    content = (
      <div className="empty" role="status">
        <div className="spinner" aria-hidden="true" />
        <p>Cargando inventario...</p>
      </div>
    )
  } else if (error) {
    content = (
      <div className="alert" role="alert">
        <AlertTriangle size={18} aria-hidden="true" />
        <div>
          <p>{error}</p>
          <button type="button" className="link-button" onClick={resetProducts}>
            Reintentar
          </button>
        </div>
      </div>
    )
  } else if (page === 'inicio') {
    content = (
      <HomePage
        products={products}
        summary={summary}
        movements={movements}
        movementLabels={MOVEMENT_LABELS}
        timeAgo={timeAgo}
      />
    )
  } else if (page === 'productos') {
    content = (
      <ProductsPage
        products={products}
        query={query}
        onClearQuery={() => setQuery('')}
        onCreate={handleAddProduct}
        onExport={exportProducts}
        onAdjustStock={(id, delta) => {
          const product = products.find((p) => p.id === id)
          updateStock(id, delta)
          record(
            delta > 0 ? 'stock_in' : 'stock_out',
            id,
            product?.name ?? id,
            `${delta > 0 ? '+' : ''}${delta} unidades`
          )
          addToast(delta > 0 ? 'Entrada de stock registrada' : 'Salida de stock registrada', 'success')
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
          const ok = await confirm(`Se eliminará "${product?.name}" del inventario. Esta acción no se puede deshacer.`, {
            title: 'Eliminar producto',
            confirmLabel: 'Eliminar',
          })
          if (ok) {
            removeProduct(id)
            record('remove', id, product?.name ?? id, 'Eliminado del inventario')
            addToast('Producto eliminado', 'warning')
          }
        }}
      />
    )
  } else if (page === 'movimientos') {
    content = (
      <MovementsPage movements={movements} labels={MOVEMENT_LABELS} timeAgo={timeAgo} onClear={handleClearHistory} />
    )
  } else {
    content = <ReportsPage products={products} />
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
