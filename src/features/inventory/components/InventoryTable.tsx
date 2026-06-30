import { useState } from 'react'
import type { NewProductData, Product } from '../types'

interface InventoryTableProps {
  products: Product[]
  onAdjustStock: (productId: string, delta: number) => void
  onUpdate: (productId: string, changes: Partial<NewProductData>) => void
  onRemove: (productId: string) => void
}

const categories = ['Computadoras', 'Monitores', 'Redes', 'Periféricos', 'Almacenamiento']

type EditableProductData = Partial<NewProductData>

export function InventoryTable({ products, onAdjustStock, onUpdate, onRemove }: InventoryTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<EditableProductData>({})
  const [adjustments, setAdjustments] = useState<Record<string, number>>({})

  function startEdit(product: Product) {
    setEditingId(product.id)
    setDraft({
      name: product.name,
      category: product.category,
      sku: product.sku,
      supplier: product.supplier,
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl ?? '',
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setDraft({})
  }

  function handleDraftChange(field: keyof NewProductData, value: string | number) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function saveEdit(productId: string) {
    onUpdate(productId, draft)
    setEditingId(null)
    setDraft({})
  }

  function handleAdjustmentInput(productId: string, value: string) {
    const numericValue = Number(value)
    const safeValue = Number.isFinite(numericValue) && numericValue > 0 ? numericValue : 1

    setAdjustments((current) => ({ ...current, [productId]: safeValue }))
  }

  function handleRemove(productId: string) {
    const confirmed = window.confirm('¿Deseas eliminar este producto del inventario?')
    if (confirmed) {
      onRemove(productId)
    }
  }

  return (
    <section className="inventory-table">
      <h2>Productos en inventario</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Stock</th>
              <th>Precio</th>
              <th>Proveedor</th>
              <th>Última actualización</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
          {products.map((product) => {
            const currentAdjustment = adjustments[product.id] ?? 1
            const isEditing = editingId === product.id

            return (
              <tr key={product.id}>
                <td>
                  {product.imageUrl ? (
                    <img className="product-thumb" src={product.imageUrl} alt={product.name} />
                  ) : (
                    <div className="product-thumb placeholder">📦</div>
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <div className="edit-field-stack">
                      <input
                        type="text"
                        value={draft.name ?? ''}
                        onChange={(event) => handleDraftChange('name', event.target.value)}
                        placeholder="Nombre"
                      />
                      <small>ID: {product.id}</small>
                    </div>
                  ) : (
                    <div className="product-name-cell">
                      <strong>{product.name}</strong>
                      <small>ID: {product.id}</small>
                    </div>
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <select value={draft.category ?? 'Computadoras'} onChange={(event) => handleDraftChange('category', event.target.value)}>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  ) : (
                    product.category
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={draft.stock ?? 0}
                      onChange={(event) => handleDraftChange('stock', Number(event.target.value))}
                    />
                  ) : (
                    <div className="stock-cell">
                      <span>{product.stock}</span>
                      <div className="stock-adjust">
                        <button type="button" onClick={() => onAdjustStock(product.id, -currentAdjustment)}>
                          −
                        </button>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          inputMode="numeric"
                          value={currentAdjustment}
                          onChange={(event) => handleAdjustmentInput(product.id, event.target.value)}
                        />
                        <button type="button" onClick={() => onAdjustStock(product.id, currentAdjustment)}>
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={draft.price ?? 0}
                      onChange={(event) => handleDraftChange('price', Number(event.target.value))}
                    />
                  ) : (
                    `$${product.price.toLocaleString()}`
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <input
                      type="text"
                      value={draft.supplier ?? ''}
                      onChange={(event) => handleDraftChange('supplier', event.target.value)}
                      placeholder="Proveedor"
                    />
                  ) : (
                    product.supplier
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <input
                      type="text"
                      value={draft.imageUrl ?? ''}
                      onChange={(event) => handleDraftChange('imageUrl', event.target.value)}
                      placeholder="URL de imagen"
                    />
                  ) : (
                    product.lastUpdated
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <div className="actions-row">
                      <button type="button" onClick={() => saveEdit(product.id)}>
                        Guardar
                      </button>
                      <button type="button" onClick={cancelEdit}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div className="actions-row">
                      <button type="button" onClick={() => startEdit(product)}>
                        Editar
                      </button>
                      <button type="button" className="danger" onClick={() => handleRemove(product.id)}>
                        Eliminar
                      </button>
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
