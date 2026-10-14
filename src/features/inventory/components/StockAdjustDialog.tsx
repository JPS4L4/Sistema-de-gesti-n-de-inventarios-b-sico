import { useId, useState } from 'react'
import { Dialog } from '../../../components/ui/Dialog'
import type { Product } from '../types'

interface StockAdjustDialogProps {
  product: Product
  /** Positive for an entry, negative for an exit */
  onApply: (delta: number) => void
  onClose: () => void
}

type Mode = 'in' | 'out'

export function StockAdjustDialog({ product, onApply, onClose }: StockAdjustDialogProps) {
  const [mode, setMode] = useState<Mode>('in')
  const [quantity, setQuantity] = useState('1')
  const [attempted, setAttempted] = useState(false)
  const uid = useId()
  const formId = `${uid}-form`

  const amount = Number(quantity)
  let error = ''
  if (quantity.trim() === '' || !Number.isInteger(amount) || amount < 1) {
    error = 'Indica una cantidad entera mayor o igual a 1.'
  } else if (mode === 'out' && amount > product.stock) {
    error = `No puedes sacar más unidades de las que hay (${product.stock}).`
  }

  const valid = !error
  const nextStock = valid ? product.stock + (mode === 'in' ? amount : -amount) : null
  const visibleError = attempted || (mode === 'out' && amount > product.stock) ? error : ''

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAttempted(true)
    if (!valid) return
    onApply(mode === 'in' ? amount : -amount)
  }

  return (
    <Dialog
      size="sm"
      title="Ajustar stock"
      description={product.name}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" form={formId} className="btn btn--primary">
            Aplicar ajuste
          </button>
        </>
      }
    >
      <form id={formId} className="stack" onSubmit={handleSubmit} noValidate>
        <fieldset className="segmented">
          <legend className="field-label">Tipo de movimiento</legend>
          <div className="segmented__group">
            {(
              [
                ['in', 'Entrada'],
                ['out', 'Salida'],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className="segmented__item">
                <input
                  type="radio"
                  name={`${uid}-mode`}
                  value={value}
                  checked={mode === value}
                  onChange={() => setMode(value)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="field">
          <label htmlFor={`${uid}-qty`}>Cantidad</label>
          <input
            id={`${uid}-qty`}
            className="input input--mono"
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            aria-invalid={visibleError ? true : undefined}
            aria-describedby={visibleError ? `${uid}-error` : undefined}
            data-autofocus
          />
          {visibleError && (
            <p id={`${uid}-error`} className="field-error" role="alert">
              {visibleError}
            </p>
          )}
        </div>

        <p className="stock-preview" aria-live="polite">
          Stock actual <strong>{product.stock}</strong>
          <span aria-hidden="true"> → </span>
          <span className="sr-only"> pasará a </span>
          <strong>{nextStock ?? product.stock}</strong>
        </p>
      </form>
    </Dialog>
  )
}
