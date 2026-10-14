import { useCallback, useState } from 'react'

const SESSION_KEY = 'inventory-session'

// Demo credentials: there is no real backend
const DEMO_USER = 'admin'
const DEMO_PASSWORD = '1234'

export function useAuth() {
  const [user, setUser] = useState<string | null>(() => sessionStorage.getItem(SESSION_KEY))

  const login = useCallback((username: string, password: string): boolean => {
    if (username.trim() === DEMO_USER && password === DEMO_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, DEMO_USER)
      setUser(DEMO_USER)
      return true
    }
    return false
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY)
    setUser(null)
  }, [])

  return { user, login, logout }
}
