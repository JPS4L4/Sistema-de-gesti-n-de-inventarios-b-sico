import { useState, useCallback } from 'react'

export function useConfirm() {
  const [dialog, setDialog] = useState<{
    message: string
    onConfirm: () => void
  } | null>(null)

  const confirm = useCallback((message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setDialog({
        message,
        onConfirm: () => {
          setDialog(null)
          resolve(true)
        },
      })
    })
  }, [])

  const cancel = useCallback(() => {
    setDialog(null)
  }, [])

  return { dialog, confirm, cancel }
}