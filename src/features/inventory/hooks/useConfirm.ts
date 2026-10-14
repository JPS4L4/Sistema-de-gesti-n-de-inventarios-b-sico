import { useCallback, useRef, useState } from 'react'

interface ConfirmOptions {
  title?: string
  confirmLabel?: string
}

interface ConfirmState extends ConfirmOptions {
  message: string
}

export function useConfirm() {
  const [dialog, setDialog] = useState<ConfirmState | null>(null)
  const resolver = useRef<((accepted: boolean) => void) | null>(null)

  const settle = useCallback((accepted: boolean) => {
    resolver.current?.(accepted)
    resolver.current = null
    setDialog(null)
  }, [])

  const confirm = useCallback((message: string, options: ConfirmOptions = {}): Promise<boolean> => {
    // A new request dismisses any pending one
    resolver.current?.(false)
    return new Promise((resolve) => {
      resolver.current = resolve
      setDialog({ message, ...options })
    })
  }, [])

  const accept = useCallback(() => settle(true), [settle])
  const cancel = useCallback(() => settle(false), [settle])

  return { dialog, confirm, accept, cancel }
}
