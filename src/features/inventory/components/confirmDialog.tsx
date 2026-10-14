import { Trash2 } from 'lucide-react'
import { Dialog } from '../../../components/ui/Dialog'

interface ConfirmDialogProps {
  title?: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  title = 'Eliminar producto',
  message,
  confirmLabel = 'Eliminar',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog
      size="sm"
      title={title}
      description={message}
      onClose={onCancel}
      icon={
        <span className="dialog-icon">
          <Trash2 size={18} aria-hidden="true" />
        </span>
      }
      footer={
        <>
          {/* The safe action takes focus first */}
          <button type="button" className="btn" onClick={onCancel} data-autofocus>
            Cancelar
          </button>
          <button type="button" className="btn btn--danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    />
  )
}
