import { LoginScreen } from './features/auth/LoginScreen'
import { useAuth } from './features/auth/useAuth'
import { InventoryApp } from './features/inventory/components/InventoryApp'
import { useTheme } from './features/inventory/hooks/useTheme'

function App() {
  const { user, login, logout } = useAuth()
  // Theme lives here so the login screen also follows the saved preference
  const { theme, toggleTheme } = useTheme()

  // The inventory app (and its data hooks) only mounts once there is a session
  if (!user) return <LoginScreen onLogin={login} />

  return <InventoryApp user={user} theme={theme} onToggleTheme={toggleTheme} onLogout={logout} />
}

export default App
