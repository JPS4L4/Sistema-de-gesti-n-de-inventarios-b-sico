import { useCallback, useEffect, useState } from 'react'

export type Page = 'inicio' | 'productos' | 'movimientos' | 'informes'

const PAGES: Page[] = ['inicio', 'productos', 'movimientos', 'informes']

function readPage(): Page {
  const slug = window.location.hash.replace(/^#\/?/, '')
  return (PAGES as string[]).includes(slug) ? (slug as Page) : 'inicio'
}

/** Minimal hash router: `#/productos`. Keeps back/forward and reload working. */
export function useHashRoute() {
  const [page, setPage] = useState<Page>(readPage)

  useEffect(() => {
    const onChange = () => setPage(readPage())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const navigate = useCallback((next: Page) => {
    window.location.hash = `/${next}`
  }, [])

  return { page, navigate }
}
