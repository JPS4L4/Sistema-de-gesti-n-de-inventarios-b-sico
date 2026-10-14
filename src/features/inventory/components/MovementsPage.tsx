import { useId, useState } from 'react'
import { History, Trash2 } from 'lucide-react'
import { PageHeader } from '../../../components/ui/PageHeader'
import type { Movement, MovementType } from '../hooks/useMovementHistory'
import { MOVEMENT_ICON, MOVEMENT_TONE, MOVEMENT_TYPES } from '../movementMeta'

interface MovementsPageProps {
  movements: Movement[]
  labels: Record<MovementType, string>
  timeAgo: (date: Date) => string
  onClear: () => void
}

export function MovementsPage({ movements, labels, timeAgo, onClear }: MovementsPageProps) {
  const [type, setType] = useState<'' | MovementType>('')
  const uid = useId()

  const rows = type ? movements.filter((m) => m.type === type) : movements

  return (
    <>
      <PageHeader
        title="Movimientos"
        description="Historial de altas, ediciones, bajas y cambios de stock de esta sesión."
        actions={
          <button type="button" className="btn" onClick={onClear} disabled={movements.length === 0}>
            <Trash2 size={16} aria-hidden="true" />
            Limpiar historial
          </button>
        }
      />

      <section className="card table-card" aria-label="Historial de movimientos">
        <div className="toolbar">
          <label className="sr-only" htmlFor={`${uid}-type`}>
            Filtrar por tipo
          </label>
          <select
            id={`${uid}-type`}
            className="select select--auto"
            value={type}
            onChange={(e) => setType(e.target.value as '' | MovementType)}
          >
            <option value="">Todos los tipos</option>
            {MOVEMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {labels[t]}
              </option>
            ))}
          </select>
          {type && (
            <button type="button" className="link-button" onClick={() => setType('')}>
              Limpiar filtro
            </button>
          )}
        </div>

        {rows.length === 0 ? (
          <div className="empty">
            <span className="empty__icon">
              <History size={22} aria-hidden="true" />
            </span>
            <h2>{movements.length === 0 ? 'Sin movimientos todavía' : 'Sin resultados'}</h2>
            <p>
              {movements.length === 0
                ? 'Las acciones sobre productos y stock quedarán registradas aquí.'
                : 'No hay movimientos de este tipo.'}
            </p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Tipo</th>
                  <th scope="col">Producto</th>
                  <th scope="col">Detalle</th>
                  <th scope="col" className="num">
                    Cuándo
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => {
                  const Icon = MOVEMENT_ICON[m.type]
                  return (
                    <tr key={m.id}>
                      <td>
                        <span className={`badge ${MOVEMENT_TONE[m.type]}`}>
                          <Icon size={12} aria-hidden="true" />
                          {labels[m.type]}
                        </span>
                      </td>
                      <td className="product-cell__name">{m.productName}</td>
                      <td className="muted mono">{m.description}</td>
                      <td className="num muted">
                        <time dateTime={m.timestamp.toISOString()} title={m.timestamp.toLocaleString('es-CO')}>
                          {timeAgo(m.timestamp)}
                        </time>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
