import { useEffect, useId, useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import type { NewProductData, Product } from '../types'
import { hasErrors, validateProduct, type ProductField } from '../validation'
import { categoryLabel, categoryOptions } from '../productMeta'

interface InventoryFormProps {
  /** Id for the <form>, so a submit button outside of it (dialog footer) can target it */
  formId: string
  /** Full inventory, used to keep the SKU unique */
  products: Product[]
  /** Product being edited; omit to create a new one */
  initial?: Product
  onSubmit: (product: NewProductData) => void
}

const emptyForm: NewProductData = {
  name: '',
  category: 'Computadoras',
  sku: '',
  supplier: '',
  price: 0,
  stock: 0,
  imageUrl: '',
}

function toFormData(product: Product): NewProductData {
  return {
    name: product.name,
    category: product.category,
    sku: product.sku,
    supplier: product.supplier,
    price: product.price,
    stock: product.stock,
    imageUrl: product.imageUrl ?? '',
  }
}

function numberValue(value: number, hideZero: boolean) {
  if (Number.isNaN(value)) return ''
  return hideZero && value === 0 ? '' : value
}

export function InventoryForm({ formId, products, initial, onSubmit }: InventoryFormProps) {
  const isEdit = Boolean(initial)
  const [product, setProduct] = useState<NewProductData>(() => (initial ? toFormData(initial) : { ...emptyForm }))
  const [submitCount, setSubmitCount] = useState(0)
  const [imageError, setImageError] = useState('')
  const formRef = useRef<HTMLFormElement>(null)
  const uid = useId()

  // Errors show after the first submit attempt and update as the user types
  const errors = submitCount > 0 ? validateProduct(product, { products, currentId: initial?.id }) : {}

  // After a failed submit, send focus to the first invalid field
  useEffect(() => {
    if (submitCount === 0) return
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [submitCount])

  function handleChange(field: keyof NewProductData, value: string | number) {
    setProduct((cur) => ({ ...cur, [field]: value }))
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageError('')
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') handleChange('imageUrl', reader.result)
    }
    reader.onerror = () => setImageError('No se pudo cargar la imagen.')
    reader.readAsDataURL(file)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitCount((n) => n + 1)
    if (hasErrors(validateProduct(product, { products, currentId: initial?.id }))) return
    onSubmit(product)
  }

  function fieldProps(field: ProductField) {
    return {
      id: `${uid}-${field}`,
      'aria-invalid': errors[field] ? (true as const) : undefined,
      'aria-describedby': errors[field] ? `${uid}-${field}-error` : undefined,
    }
  }

  function renderError(field: ProductField) {
    const message = errors[field]
    if (!message) return null
    return (
      <p id={`${uid}-${field}-error`} className="field-error" role="alert">
        {message}
      </p>
    )
  }

  return (
    <form id={formId} ref={formRef} className="form-grid" onSubmit={handleSubmit} noValidate>
      <div className="field form-grid__wide">
        <label htmlFor={`${uid}-name`}>Nombre del producto</label>
        <input
          {...fieldProps('name')}
          className="input"
          type="text"
          value={product.name}
          onChange={(e) => handleChange('name', e.target.value)}
          placeholder="Ej. MacBook Pro 14"
        />
        {renderError('name')}
      </div>

      <div className="field">
        <label htmlFor={`${uid}-category`}>Categoría</label>
        <select
          id={`${uid}-category`}
          className="select"
          value={product.category}
          onChange={(e) => handleChange('category', e.target.value)}
        >
          {categoryOptions(products, product.category).map((c) => (
            <option key={c} value={c}>
              {categoryLabel(c)}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor={`${uid}-sku`}>SKU</label>
        <input
          {...fieldProps('sku')}
          className="input input--mono"
          type="text"
          value={product.sku}
          onChange={(e) => handleChange('sku', e.target.value)}
          placeholder="Código único de inventario"
        />
        {renderError('sku')}
      </div>

      <div className="field form-grid__wide">
        <label htmlFor={`${uid}-supplier`}>Proveedor</label>
        <input
          {...fieldProps('supplier')}
          className="input"
          type="text"
          value={product.supplier}
          onChange={(e) => handleChange('supplier', e.target.value)}
          placeholder="Nombre del proveedor"
        />
        {renderError('supplier')}
      </div>

      <div className="field">
        <label htmlFor={`${uid}-price`}>Precio unitario (USD)</label>
        <input
          {...fieldProps('price')}
          className="input input--mono"
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          placeholder="0.00"
          value={numberValue(product.price, !isEdit)}
          onChange={(e) => handleChange('price', e.target.value === '' ? NaN : Number(e.target.value))}
        />
        {renderError('price')}
      </div>

      <div className="field">
        <label htmlFor={`${uid}-stock`}>{isEdit ? 'Stock' : 'Stock inicial'}</label>
        <input
          {...fieldProps('stock')}
          className="input input--mono"
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          placeholder="0"
          value={numberValue(product.stock, !isEdit)}
          onChange={(e) => handleChange('stock', e.target.value === '' ? NaN : Number(e.target.value))}
        />
        {isEdit && !errors.stock && (
          <p className="field-hint">Si cambias el stock se registra una entrada o salida en Movimientos.</p>
        )}
        {renderError('stock')}
      </div>

      <div className="field form-grid__wide">
        <span className="field-label">Imagen (opcional)</span>
        {product.imageUrl ? (
          <div className="image-field">
            <img src={product.imageUrl} alt="Vista previa del producto" />
            <button type="button" className="btn btn--sm" onClick={() => handleChange('imageUrl', '')}>
              <X size={14} aria-hidden="true" />
              Quitar imagen
            </button>
          </div>
        ) : (
          <>
            <input id={`${uid}-image`} className="sr-only" type="file" accept="image/*" onChange={handleImageUpload} />
            <label htmlFor={`${uid}-image`} className="file-drop">
              <ImagePlus size={18} aria-hidden="true" />
              <span>Elegir archivo de imagen</span>
            </label>
          </>
        )}
        {imageError && (
          <p className="field-error" role="alert">
            {imageError}
          </p>
        )}
      </div>
    </form>
  )
}
