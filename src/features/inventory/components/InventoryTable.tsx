import { useState, useRef } from 'react'
import type { NewProductData, Product } from '../types'

interface InventoryTableProps {
  products: Product[]
  onAdjustStock: (productId: string, delta: number) => void
  onUpdate: (productId: string, changes: Partial<NewProductData>) => void
  onRemove: (productId: string) => void
}

const categories = ['Computadoras', 'Monitores', 'Redes', 'Periféricos', 'Almacenamiento']
const PAGE_SIZE = 10

type EditableProductData = Partial<NewProductData>

const CATEGORY_COLORS: Record<string, string> = {
  Computadoras:   '#dbeafe|#1d4ed8',
  Monitores:      '#ede9fe|#6d28d9',
  Redes:          '#dcfce7|#15803d',
  Periféricos:    '#fef3c7|#b45309',
  Almacenamiento: '#fce7f3|#be185d',
}

function CategoryBadge({ category }: { category: string }) {
  const [bg, color] = (CATEGORY_COLORS[category] ?? '#f1f5f9|#475569').split('|')
  return (
    <span className="category-badge" style={{ background: bg, color }}>
      {category}
    </span>
  )
}

function StockIndicator({ stock }: { stock: number }) {
  const level = stock === 0 ? 'out' : stock <= 5 ? 'low' : 'ok'
  const label = { out: 'Agotado', low: 'Stock bajo', ok: 'En stock' }[level]
  return (
    <span className={`stock-indicator stock-indicator--${level}`}>
      <span className="stock-dot" />
      {label}
    </span>
  )
}

export function InventoryTable({ products, onAdjustStock, onUpdate, onRemove }: InventoryTableProps) {
  const [editingId, setEditingId]   = useState<string | null>(null)
  const [draft, setDraft]           = useState<EditableProductData>({})
  const [adjustments, setAdjustments] = useState<Record<string, number>>({})
  const [page, setPage]             = useState(1)

  // Drag-to-scroll
  const scrollRef  = useRef<HTMLDivElement>(null)
  const dragState  = useRef({ active: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 })

  function onMouseDown(e: React.MouseEvent) {
    const el = scrollRef.current
    if (!el) return
    dragState.current = { active: true, startX: e.pageX, startY: e.pageY, scrollLeft: el.scrollLeft, scrollTop: el.scrollTop }
    el.style.cursor = 'grabbing'
    el.style.userSelect = 'none'
  }

  function onMouseMove(e: React.MouseEvent) {
    const s = dragState.current
    const el = scrollRef.current
    if (!s.active || !el) return
    el.scrollLeft = s.scrollLeft - (e.pageX - s.startX)
    el.scrollTop  = s.scrollTop  - (e.pageY - s.startY)
  }

  function onMouseUp() {
    const el = scrollRef.current
    if (!el) return
    dragState.current.active = false
    el.style.cursor = 'grab'
    el.style.userSelect = ''
  }

  // Paginación
  const totalPages  = Math.max(1, Math.ceil(products.length / PAGE_SIZE))
  const safePage    = Math.min(page, totalPages)
  const paginated   = products.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  function goTo(p: number) {
    setPage(Math.max(1, Math.min(p, totalPages)))
    setEditingId(null)
    setDraft({})
  }

  // Edición
  function startEdit(product: Product) {
    setEditingId(product.id)
    setDraft({
      name: product.name, category: product.category, sku: product.sku,
      supplier: product.supplier, price: product.price, stock: product.stock,
      imageUrl: product.imageUrl ?? '',
    })
  }

  function cancelEdit() { setEditingId(null); setDraft({}) }

  function handleDraftChange(field: keyof NewProductData, value: string | number) {
    setDraft((cur) => ({ ...cur, [field]: value }))
  }

  function saveEdit(productId: string) {
    onUpdate(productId, draft)
    setEditingId(null)
    setDraft({})
  }

  function handleAdjustmentInput(productId: string, value: string) {
    const n = Number(value)
    setAdjustments((cur) => ({ ...cur, [productId]: Number.isFinite(n) && n > 0 ? n : 1 }))
  }

  // Páginas a mostrar en el paginador
  function pageNumbers(): (number | '…')[] {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
    const pages: (number | '…')[] = [1]
    if (safePage > 3) pages.push('…')
    for (let i = Math.max(2, safePage - 1); i <= Math.min(totalPages - 1, safePage + 1); i++) pages.push(i)
    if (safePage < totalPages - 2) pages.push('…')
    pages.push(totalPages)
    return pages
  }

  if (products.length === 0) {
    return (
      <section className="inventory-table">
        <div className="table-empty">
          <span className="table-empty-icon">📦</span>
          <p>No hay productos que mostrar.</p>
          <small>Agrega un producto o ajusta los filtros de búsqueda.</small>
        </div>
      </section>
    )
  }

  return (
    <section className="inventory-table">

      {/* Cabecera de la tabla: título + paginador */}
      <div className="table-topbar">
        <div className="table-meta">
          <span className="table-count">
            {products.length} producto{products.length !== 1 ? 's' : ''}
          </span>
          <span className="table-page-info">
            Página {safePage} de {totalPages}
          </span>
        </div>

        <div className="pagination">
          <button
            className="page-btn page-btn--arrow"
            onClick={() => goTo(safePage - 1)}
            disabled={safePage === 1}
            aria-label="Página anterior"
          >
            ‹
          </button>

          {pageNumbers().map((p, i) =>
            p === '…' ? (
              <span key={`ellipsis-${i}`} className="page-ellipsis">…</span>
            ) : (
              <button
                key={p}
                className={`page-btn ${safePage === p ? 'page-btn--active' : ''}`}
                onClick={() => goTo(p as number)}
              >
                {p}
              </button>
            )
          )}

          <button
            className="page-btn page-btn--arrow"
            onClick={() => goTo(safePage + 1)}
            disabled={safePage === totalPages}
            aria-label="Página siguiente"
          >
            ›
          </button>
        </div>
      </div>

      {/* Tabla con drag-to-scroll */}
      <div
        ref={scrollRef}
        className="table-scroll"
        style={{ cursor: 'grab' }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th>SKU</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Proveedor</th>
              <th>Actualizado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((product) => {
              const adj = adjustments[product.id] ?? 1
              const isEditing = editingId === product.id

              return (
                <tr key={product.id} className={isEditing ? 'row--editing' : ''}>

                  {/* Producto */}
                  <td>
                    <div className="product-cell">
                      {product.imageUrl ? (
                        <img className="product-thumb" src={product.imageUrl} alt={product.name} />
                      ) : (
                        <div className="product-thumb placeholder">
                          {product.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="product-cell-info">
                        {isEditing ? (
                          <input className="cell-input" type="text" value={draft.name ?? ''}
                            onChange={(e) => handleDraftChange('name', e.target.value)}
                            placeholder="Nombre del producto" />
                        ) : (
                          <strong>{product.name}</strong>
                        )}
                        <small>{product.id}</small>
                      </div>
                    </div>
                  </td>

                  {/* Categoría */}
                  <td>
                    {isEditing ? (
                      <select className="cell-select" value={draft.category ?? 'Computadoras'}
                        onChange={(e) => handleDraftChange('category', e.target.value)}>
                        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    ) : (
                      <CategoryBadge category={product.category} />
                    )}
                  </td>

                  {/* SKU */}
                  <td>
                    {isEditing ? (
                      <input className="cell-input" type="text" value={draft.sku ?? ''}
                        onChange={(e) => handleDraftChange('sku', e.target.value)} placeholder="SKU" />
                    ) : (
                      <code className="sku-code">{product.sku}</code>
                    )}
                  </td>

                  {/* Precio */}
                  <td>
                    {isEditing ? (
                      <input className="cell-input cell-input--number" type="number" min="0" step="0.01"
                        value={draft.price ?? 0}
                        onChange={(e) => handleDraftChange('price', Number(e.target.value))} />
                    ) : (
                      <span className="price-value">
                        ${product.price.toLocaleString('es-CO', { maximumFractionDigits: 0 })}
                      </span>
                    )}
                  </td>

                  {/* Stock */}
                  <td>
                    {isEditing ? (
                      <input className="cell-input cell-input--number" type="number" min="0"
                        value={draft.stock ?? 0}
                        onChange={(e) => handleDraftChange('stock', Number(e.target.value))} />
                    ) : (
                      <div className="stock-control">
                        <button type="button" className="stock-btn"
                          onClick={() => onAdjustStock(product.id, -adj)}
                          disabled={product.stock === 0} aria-label="Reducir stock">−</button>
                        <span className="stock-count">{product.stock}</span>
                        <button type="button" className="stock-btn"
                          onClick={() => onAdjustStock(product.id, adj)}
                          aria-label="Aumentar stock">+</button>
                        <input type="number" className="stock-delta" min="1" value={adj}
                          onChange={(e) => handleAdjustmentInput(product.id, e.target.value)}
                          aria-label="Cantidad a ajustar" />
                      </div>
                    )}
                  </td>

                  {/* Estado */}
                  <td>
                    <StockIndicator stock={isEditing ? (draft.stock ?? product.stock) : product.stock} />
                  </td>

                  {/* Proveedor */}
                  <td>
                    {isEditing ? (
                      <input className="cell-input" type="text" value={draft.supplier ?? ''}
                        onChange={(e) => handleDraftChange('supplier', e.target.value)}
                        placeholder="Proveedor" />
                    ) : (
                      <span className="supplier-name">{product.supplier}</span>
                    )}
                  </td>

                  {/* Última actualización */}
                  <td>
                    <span className="date-value">{product.lastUpdated}</span>
                  </td>

                  {/* Acciones */}
                  <td>
                    {isEditing ? (
                      <div className="actions-row">
                        <button type="button" className="action-btn action-btn--save"
                          onClick={() => saveEdit(product.id)}>Guardar</button>
                        <button type="button" className="action-btn action-btn--cancel"
                          onClick={cancelEdit}>Cancelar</button>
                      </div>
                    ) : (
                      <div className="actions-row">
                        <button type="button" className="action-btn action-btn--edit"
                          onClick={() => startEdit(product)}>✏️ Editar</button>
                        <button type="button" className="action-btn action-btn--delete"
                          onClick={() => onRemove(product.id)}>🗑️ Borrar</button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}