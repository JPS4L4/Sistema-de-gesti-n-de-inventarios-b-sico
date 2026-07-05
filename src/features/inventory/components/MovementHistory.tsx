import { useEffect, useRef } from 'react'
import type { Movement, MovementType } from '../hooks/useMovementHistory'

interface MovementHistoryProps {
  movements: Movement[]
  onClear: () => void
  onClose: () => void
  timeAgo: (date: Date) => string
  icons: Record<MovementType, string>
}

const TYPE_CLASS: Record<MovementType, string> = {
  add:       'movement--add',
  remove:    'movement--remove',
  stock_in:  'movement--stock-in',
  stock_out: 'movement--stock-out',
  update:    'movement--update',
}

export function MovementHistory({ movements, onClear, onClose, timeAgo, icons }: MovementHistoryProps) {
  const panelRef = useRef<HTMLDivElement>(null)

  // Cerrar al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  // Cerrar con Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div className="history-panel" ref={panelRef} role="dialog" aria-label="Historial de movimientos">
      <div className="history-header">
        <div className="history-header-left">
          <h3>Historial</h3>
          <span className="history-badge">{movements.length}</span>
        </div>
        <div className="history-header-right">
          {movements.length > 0 && (
            <button className="history-clear" onClick={onClear} title="Limpiar historial">
              Limpiar
            </button>
          )}
          <button className="history-close" onClick={onClose} aria-label="Cerrar historial">
            ✕
          </button>
        </div>
      </div>

      <div className="history-list">
        {movements.length === 0 ? (
          <div className="history-empty">
            <span>🕐</span>
            <p>Sin movimientos registrados.</p>
            <small>Las acciones sobre productos aparecerán aquí.</small>
          </div>
        ) : (
          movements.map((m) => (
            <div key={m.id} className={`movement-item ${TYPE_CLASS[m.type]}`}>
              <div className="movement-icon">{icons[m.type]}</div>
              <div className="movement-body">
                <p className="movement-product">{m.productName}</p>
                <small className="movement-desc">{m.description}</small>
              </div>
              <span className="movement-time">{timeAgo(m.timestamp)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}