import { AlertTriangle, CheckCircle2, X, XCircle } from 'lucide-react'

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'warning'
}

interface ToastContainerProps {
  toasts: Toast[]
  onRemove: (id: string) => void
}

const icons = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  // The live region stays mounted so screen readers announce new toasts
  return (
    <div className="toast-region" role="region" aria-label="Notificaciones" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = icons[toast.type]
        return (
          <div key={toast.id} className={`toast toast--${toast.type}`}>
            <Icon className="toast__icon" size={18} aria-hidden="true" />
            <span className="toast__message">{toast.message}</span>
            <button
              type="button"
              className="btn btn--ghost btn--icon btn--sm"
              onClick={() => onRemove(toast.id)}
              aria-label="Cerrar notificación"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
