import { useState } from 'react'
import type { NewProductData, Product } from '../types'
import { hasErrors, validateProduct } from '../validation'

interface InventoryFormProps {
  products: Product[]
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

export function InventoryForm({ products, onAdd }: InventoryFormProps) {
  const [product, setProduct] = useState<NewProductData>({ ...initialForm })
  const [submitted, setSubmitted] = useState(false)

  // Los errores se muestran tras el primer intento de envío y se actualizan al escribir
  const errors = submitted ? validateProduct(product, { products }) : {}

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
    setSubmitted(true)
    if (hasErrors(validateProduct(product, { products }))) return
    onAdd(product)
    setProduct({ ...initialForm })
    setSubmitted(false)
  }

  return (
    <form className="inventory-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <label>
          Nombre del producto
          <input
            type="text"
            value={product.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Ej. MacBook Pro 14"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'form-name-error' : undefined}
          />
          {errors.name && <small id="form-name-error" className="field-error" role="alert">{errors.name}</small>}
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
            aria-invalid={errors.sku ? true : undefined}
            aria-describedby={errors.sku ? 'form-sku-error' : undefined}
          />
          {errors.sku && <small id="form-sku-error" className="field-error" role="alert">{errors.sku}</small>}
        </label>
        <label>
          Proveedor
          <input
            type="text"
            value={product.supplier}
            onChange={(e) => handleChange('supplier', e.target.value)}
            placeholder="Nombre del proveedor"
            aria-invalid={errors.supplier ? true : undefined}
            aria-describedby={errors.supplier ? 'form-supplier-error' : undefined}
          />
          {errors.supplier && <small id="form-supplier-error" className="field-error" role="alert">{errors.supplier}</small>}
        </label>
        <label>
          Precio unitario (USD)
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={Number.isNaN(product.price) ? '' : product.price || ''}
            onChange={(e) => handleChange('price', e.target.value === '' ? NaN : Number(e.target.value))}
            aria-invalid={errors.price ? true : undefined}
            aria-describedby={errors.price ? 'form-price-error' : undefined}
          />
          {errors.price && <small id="form-price-error" className="field-error" role="alert">{errors.price}</small>}
        </label>
        <label>
          Stock inicial
          <input
            type="number"
            min="0"
            step="1"
            placeholder="0"
            value={Number.isNaN(product.stock) ? '' : product.stock || ''}
            onChange={(e) => handleChange('stock', e.target.value === '' ? NaN : Number(e.target.value))}
            aria-invalid={errors.stock ? true : undefined}
            aria-describedby={errors.stock ? 'form-stock-error' : undefined}
          />
          {errors.stock && <small id="form-stock-error" className="field-error" role="alert">{errors.stock}</small>}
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

      <button type="submit">
        Guardar producto
      </button>
    </form>
  )
}
