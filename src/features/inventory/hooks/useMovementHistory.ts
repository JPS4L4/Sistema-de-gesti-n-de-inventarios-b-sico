import { useState, useCallback } from 'react'

export type MovementType = 'add' | 'remove' | 'stock_in' | 'stock_out' | 'update'

export interface Movement {
  id: string
  type: MovementType
  productId: string
  productName: string
  description: string
  timestamp: Date
}

const MOVEMENT_LABELS: Record<MovementType, string> = {
  add:       'Producto agregado',
  remove:    'Producto eliminado',
  stock_in:  'Entrada de stock',
  stock_out: 'Salida de stock',
  update:    'Producto editado',
}

const MOVEMENT_ICONS: Record<MovementType, string> = {
  add:       '➕',
  remove:    '🗑️',
  stock_in:  '📦',
  stock_out: '📤',
  update:    '✏️',
}

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60)  return 'Hace un momento'
  if (seconds < 3600)  return `Hace ${Math.floor(seconds / 60)} min`
  if (seconds < 86400) return `Hace ${Math.floor(seconds / 3600)} h`
  return `Hace ${Math.floor(seconds / 86400)} días`
}

export function useMovementHistory() {
  const [movements, setMovements] = useState<Movement[]>([])

  const record = useCallback((
    type: MovementType,
    productId: string,
    productName: string,
    detail?: string
  ) => {
    const movement: Movement = {
      id: crypto.randomUUID(),
      type,
      productId,
      productName,
      description: detail ?? MOVEMENT_LABELS[type],
      timestamp: new Date(),
    }
    setMovements((cur) => [movement, ...cur].slice(0, 100)) // máximo 100
  }, [])

  function clearHistory() {
    setMovements([])
  }

  return { movements, record, clearHistory, timeAgo, MOVEMENT_ICONS, MOVEMENT_LABELS }
}