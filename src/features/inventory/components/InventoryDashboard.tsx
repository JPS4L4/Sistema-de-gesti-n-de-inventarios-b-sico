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
import { useTheme } from '../hooks/useTheme'

type ViewMode = 'home' | 'dashboard' | 'analytics'

export function InventoryDashboard() {
  const { products, summary, isLoading, error, addProduct, updateProduct, updateStock, removeProduct,resetProducts } = useInventory()
  const [activeView, setActiveView] = useState<ViewMode>('home')
  const [showForm, setShowForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { toasts, addToast, removeToast } = useToast()
  const { dialog, confirm, accept, cancel } = useConfirm()
  const { exportProducts } = useExportCSV()
  const { movements, record, clearHistory, timeAgo, MOVEMENT_ICONS } = useMovementHistory()
  const { theme, toggleTheme } = useTheme()
  const [showHistory, setShowHistory] = useState(false)


  const recentProducts = products.slice(0, 4)
  const lowStockProducts = products.filter((p) => p.stock <= 5)

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.supplier.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    )
  }, [products, searchQuery])

  const categoryData = useMemo(() => {
    const grouped = products.reduce<Record<string, { name: string; count: number; value: number; stock: number }>>(
      (acc, product) => {
        if (!acc[product.category]) {
          acc[product.category] = { name: product.category, count: 0, value: 0, stock: 0 }
        }
        acc[product.category].count += 1
        acc[product.category].value += product.price * product.stock
        acc[product.category].stock += product.stock
        return acc
      },
      {}
    )
    return Object.values(grouped).sort((a, b) => b.value - a.value)
  }, [products])

  const stockChartData = useMemo(() => {
    return [...products].sort((a, b) => b.stock - a.stock).slice(0, 6)
  }, [products])

  const maxCategoryValue = Math.max(...categoryData.map((i) => i.value), 1)
  const maxStockValue = Math.max(...stockChartData.map((i) => i.stock), 1)

  function handleAddProduct(data: Parameters<typeof addProduct>[0]) {
  addProduct(data)
  setShowForm(false)
  record('add', 'nuevo', data.name, `Agregado con stock inicial: ${data.stock}`)
  addToast('Producto agregado al inventario', 'success')
}

  

  if (isLoading)
    return (
      <main className="inventory-dashboard">
        <div className="loading-state">
          <div className="loading-spinner" />
          <p>Cargando inventario...</p>
        </div>
      </main>
    )

  if (error)
    return (
      <main className="inventory-dashboard">
        <div className="error-state">
          <p>⚠️ {error}</p>
        </div>
      </main>
    )

  return (
    <>
    
    <main className="inventory-dashboard">
      <header className="dashboard-header">
        <div className="header-brand">
          <p className="subtitle">Gestión de inventario</p>
          <h1>TechStore Pro</h1>
        </div>
        <div className="dashboard-toggle" role="tablist" aria-label="Vistas del sistema">
          {(['home', 'dashboard', 'analytics'] as ViewMode[]).map((view) => (
            <button
              key={view}
              type="button"
              className={activeView === view ? 'toggle-pill active' : 'toggle-pill'}
              onClick={() => setActiveView(view)}
            >
              {view === 'home' ? 'Inicio' : view === 'dashboard' ? 'Dashboard' : 'Gráficos'}
            </button>
          ))}
          <button
  type="button"
  className="btn-theme"
  onClick={toggleTheme}
  aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
>
  {theme === 'dark' ? '☀️' : '🌙'}
</button>
        </div>

        <button
              type="button"
              className="reset-btn"
              onClick={() => resetProducts()}
            >
              Reiniciar Demo
            </button>
      </header>

      {activeView === 'home' && (
        <section className="home-view">
          <div className="hero-panel">
            <div className="hero-content">
              <p className="hero-eyebrow">Bienvenido</p>
              <h2>Control total de tu inventario tecnológico</h2>
              <p>
                Monitorea stock, registra movimientos y analiza el valor de tu inventario
                en tiempo real desde un solo lugar.
              </p>
              <div className="hero-actions">
                <button type="button" className="primary-action" onClick={() => setActiveView('dashboard')}>
                  Ir al dashboard →
                </button>
                <button type="button" className="secondary-action" onClick={() => setActiveView('analytics')}>
                  Ver gráficos
                </button>
              </div>
            </div>
            <div className="hero-metrics">
              <div className="mini-stat">
                <strong>{summary.totalCount.toLocaleString()}</strong>
                <span>Unidades en stock</span>
              </div>
              <div className={`mini-stat ${summary.lowStockCount > 0 ? 'mini-stat--alert' : ''}`}>
                <strong>{summary.lowStockCount}</strong>
                <span>Productos con stock bajo</span>
              </div>
              <div className="mini-stat">
                <strong>${summary.totalValue.toLocaleString('es-CO', { maximumFractionDigits: 0 })}</strong>
                <span>Valor total del inventario</span>
              </div>
            </div>
          </div>

          <div className="home-grid">
            <article className="home-card">
              <div className="card-header">
                <h3>Productos recientes</h3>
                <button type="button" onClick={() => setActiveView('dashboard')}>Ver todos →</button>
              </div>
              {recentProducts.length > 0 ? (
                <ul className="preview-list">
                  {recentProducts.map((p) => (
                    <li key={p.id}>
                      <div className="preview-item-info">
                        <span>{p.name}</span>
                        <small>{p.category}</small>
                      </div>
                      <span className={`stock-badge ${p.stock <= 5 ? 'stock-badge--low' : ''}`}>
                        {p.stock} uds
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-state">Aún no hay productos registrados.</p>
              )}
            </article>

            <article className="home-card">
              <div className="card-header">
                <h3>⚠️ Alertas de stock</h3>
              </div>
              {lowStockProducts.length > 0 ? (
                <ul className="preview-list">
                  {lowStockProducts.map((p) => (
                    <li key={p.id}>
                      <div className="preview-item-info">
                        <span>{p.name}</span>
                        <small>{p.supplier}</small>
                      </div>
                      <span className="stock-badge stock-badge--low">{p.stock} uds</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-state">✓ Sin alertas activas.</p>
              )}
            </article>
          </div>
        </section>
      )}

      {activeView === 'dashboard' && (
        <section className="dashboard-view">
          {/* Toolbar */}
          <div className="dashboard-toolbar">
            <div className="search-wrapper">
              <span className="search-icon">🔍</span>
              <input
                type="search"
                className="search-input"
                placeholder="Buscar por nombre, SKU, categoría o proveedor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="search-clear" onClick={() => setSearchQuery('')} aria-label="Limpiar búsqueda">
                  ✕
                </button>
              )}
            </div>
            <div className="history-trigger-wrapper">
    <button
      type="button"
      className={`btn-history ${showHistory ? 'btn-history--active' : ''}`}
      onClick={() => setShowHistory((v) => !v)}
    >
      🕐 Historial
      {movements.length > 0 && (
        <span className="btn-history-count">{movements.length}</span>
      )}
    </button>

    {showHistory && (
      <MovementHistory
        movements={movements}
        onClear={clearHistory}
        onClose={() => setShowHistory(false)}
        timeAgo={timeAgo}
        icons={MOVEMENT_ICONS}
      />
    )}
  </div>
            <button
    type="button"
    className="btn-export"
    onClick={() => exportProducts(filteredProducts)}
    title="Descargar inventario como CSV"
  >
    ↓ Exportar CSV
  </button>
            <button
              type="button"
              className={`btn-add-product ${showForm ? 'btn-add-product--active' : ''}`}
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? '✕ Cancelar' : '+ Nuevo producto'}
            </button>
          </div>

          {/* Formulario colapsable */}
          {showForm && (
            <div className="form-drawer">
              <InventoryForm products={products} onAdd={handleAddProduct} />
            </div>
          )}

          {/* Resultados de búsqueda */}
          {searchQuery && (
            <p className="search-results-label">
              {filteredProducts.length} resultado{filteredProducts.length !== 1 ? 's' : ''} para{' '}
              <strong>"{searchQuery}"</strong>
            </p>
          )}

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
    planEditMovements(product, changes).forEach(({ type, detail }) =>
      record(type, id, product.name, detail)
    )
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
      )}

      {activeView === 'analytics' && (
        <section className="analytics-view">
          <div className="hero-panel analytics-hero">
            <div className="hero-content">
              <p className="hero-eyebrow">Análisis</p>
              <h2>Indicadores del inventario en tiempo real</h2>
              <p>Los gráficos reflejan el estado actual. Cualquier cambio en el dashboard se ve aquí de inmediato.</p>
            </div>
            <div className="hero-metrics">
              <div className={`mini-stat ${summary.lowStockCount > 0 ? 'mini-stat--alert' : ''}`}>
                <strong>{summary.lowStockCount}</strong>
                <span>Productos en alerta</span>
              </div>
              <div className="mini-stat">
                <strong>${summary.totalValue.toLocaleString('es-CO', { maximumFractionDigits: 0 })}</strong>
                <span>Valor total</span>
              </div>
            </div>
          </div>

          <InventoryStats summary={summary} products={products} />

          <div className="analytics-grid">
            <article className="home-card chart-card">
              <div className="card-header">
                <h3>Valor por categoría</h3>
              </div>
              <div className="chart-list">
                {categoryData.map((item) => (
                  <div className="chart-row" key={item.name}>
                    <div className="chart-meta">
                      <span>{item.name}</span>
                      <small>{item.count} productos</small>
                    </div>
                    <div className="chart-bar-track">
                      <div
                        className="chart-bar-fill"
                        style={{ width: `${(item.value / maxCategoryValue) * 100}%` }}
                      />
                    </div>
                    <strong>${item.value.toLocaleString('es-CO', { maximumFractionDigits: 0 })}</strong>
                  </div>
                ))}
              </div>
            </article>

            <article className="home-card chart-card">
              <div className="card-header">
                <h3>Stock destacado</h3>
              </div>
              <div className="chart-list">
                {stockChartData.map((product) => (
                  <div className="chart-row" key={product.id}>
                    <div className="chart-meta">
                      <span>{product.name}</span>
                      <small>{product.category}</small>
                    </div>
                    <div className="chart-bar-track">
                      <div
                        className="chart-bar-fill secondary"
                        style={{ width: `${(product.stock / maxStockValue) * 100}%` }}
                      />
                    </div>
                    <strong>{product.stock}</strong>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>
        
      )}
      
    </main>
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