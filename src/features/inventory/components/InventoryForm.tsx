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

function createEmptyForm(): NewProductData {
  return { ...initialForm }
}

export function InventoryForm({ onAdd }: InventoryFormProps) {
  const [product, setProduct] = useState<NewProductData>(() => createEmptyForm())

  const canSubmit = product.name.trim() !== '' && product.sku.trim() !== '' && product.supplier.trim() !== '' && product.price > 0

  function handleChange(field: keyof NewProductData, value: string | number) {
    setProduct((current) => ({ ...current, [field]: value }))
  }

  function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleChange('imageUrl', reader.result)
      }
    }
    reader.onerror = () => {
      window.alert('No se pudo cargar la imagen.')
    }
    reader.readAsDataURL(file)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit) return

    onAdd(product)
    setProduct(createEmptyForm())
  }

  return (
    <form className="inventory-form" onSubmit={handleSubmit}>
      <h2>Registrar nuevo producto</h2>
      <div className="form-grid">
        <label>
          Nombre del producto
          <input
            type="text"
            value={product.name}
            onChange={(event) => handleChange('name', event.target.value)}
            placeholder="Portátil, monitor, router..."
          />
        </label>
        <label>
          Categoría
          <select value={product.category} onChange={(event) => handleChange('category', event.target.value)}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-grid">
        <label>
          SKU
          <input
            type="text"
            value={product.sku}
            onChange={(event) => handleChange('sku', event.target.value)}
            placeholder="Código de inventario"
          />
        </label>
        <label>
          Proveedor
          <input
            type="text"
            value={product.supplier}
            onChange={(event) => handleChange('supplier', event.target.value)}
            placeholder="Proveedor"
          />
        </label>
      </div>
      <div className="form-grid compact-grid">
        <label className="field-price">
          Precio unitario
          <input
            type="number"
            min="0"
            step="1"
            value={product.price}
            onChange={(event) => handleChange('price', Number(event.target.value))}
          />
        </label>
        <label className="field-stock">
          Stock
          <input
            type="number"
            min="0"
            step="1"
            value={product.stock}
            onChange={(event) => handleChange('stock', Number(event.target.value))}
          />
        </label>
      </div>
      <label>
        Imagen del producto
        <input type="file" accept="image/*" onChange={handleImageUpload} />
      </label>
      {product.imageUrl ? (
        <div className="image-preview">
          <img src={product.imageUrl} alt="Vista previa del producto" />
          <button type="button" className="secondary" onClick={() => handleChange('imageUrl', '')}>
            Quitar imagen
          </button>
        </div>
      ) : null}
      <button type="submit" disabled={!canSubmit}>
        Añadir producto
      </button>
    </form>
  )
}
