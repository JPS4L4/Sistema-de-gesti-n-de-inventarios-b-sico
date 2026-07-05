import { useState } from 'react'
import type { NewProductData } from '../types'

interface InventoryFormProps {
  onAdd: (product: NewProductData) => void
}

const initialForm: NewProductData = {
  name: '',
  category: 'Computadoras',
  sku: '',
  supplier: '',
  price: 0,
  stock: 0,
  imageUrl: '',
}

const categories = ['Computadoras', 'Monitores', 'Redes', 'Periféricos', 'Almacenamiento']

export function InventoryForm({ onAdd }: InventoryFormProps) {
  const [product, setProduct] = useState<NewProductData>({ ...initialForm })

  const canSubmit =
    product.name.trim() !== '' &&
    product.sku.trim() !== '' &&
    product.supplier.trim() !== '' &&
    product.price > 0

  function handleChange(field: keyof NewProductData, value: string | number) {
    setProduct((cur) => ({ ...cur, [field]: value }))
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') handleChange('imageUrl', reader.result)
    }
    reader.onerror = () => window.alert('No se pudo cargar la imagen.')
    reader.readAsDataURL(file)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!canSubmit) return
    onAdd(product)
    setProduct({ ...initialForm })
  }

  return (
    <form className="inventory-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label>
          Nombre del producto
          <input
            type="text"
            value={product.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Ej. MacBook Pro 14"
          />
        </label>
        <label>
          Categoría
          <select value={product.category} onChange={(e) => handleChange('category', e.target.value)}>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label>
          SKU
          <input
            type="text"
            value={product.sku}
            onChange={(e) => handleChange('sku', e.target.value)}
            placeholder="Código único de inventario"
          />
        </label>
        <label>
          Proveedor
          <input
            type="text"
            value={product.supplier}
            onChange={(e) => handleChange('supplier', e.target.value)}
            placeholder="Nombre del proveedor"
          />
        </label>
        <label>
          Precio unitario (USD)
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={product.price || ''}
            onChange={(e) => handleChange('price', Number(e.target.value))}
          />
        </label>
        <label>
          Stock inicial
          <input
            type="number"
            min="0"
            step="1"
            placeholder="0"
            value={product.stock || ''}
            onChange={(e) => handleChange('stock', Number(e.target.value))}
          />
        </label>
      </div>

      <label className="form-label-file">
        Imagen del producto (opcional)
        <input type="file" accept="image/*" onChange={handleImageUpload} />
      </label>

      {product.imageUrl && (
        <div className="image-preview">
          <img src={product.imageUrl} alt="Vista previa" />
          <button type="button" className="secondary" onClick={() => handleChange('imageUrl', '')}>
            Quitar imagen
          </button>
        </div>
      )}

      <button type="submit" disabled={!canSubmit}>
        Guardar producto
      </button>
    </form>
  )
}