import { useState, type FormEvent } from 'react'
import './App.css'
import './features/inventory/styles.css'
import { InventoryDashboard } from './features/inventory/components/InventoryDashboard'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (username.trim() === 'admin' && password === '1234') {
      setIsAuthenticated(true)
      setError('')
      return
    }

    setError('Usuario o contraseña incorrectos')
  }

  return (
    <div className={`app-shell ${isAuthenticated ? 'authenticated' : 'locked'}`}>
      <div className={`dashboard-surface ${isAuthenticated ? '' : 'is-blurred'}`}>
        <InventoryDashboard />
      </div>

      {!isAuthenticated && (
        <div className="auth-overlay" role="dialog" aria-modal="true" aria-label="Inicio de sesión">
          <div className="auth-card">
            <p className="auth-badge">Acceso restringido</p>
            <h2>Inicia sesión</h2>
            <p className="auth-copy">Ingresa tus credenciales para ver el sistema de inventario.</p>

            <form className="auth-form" onSubmit={handleSubmit}>
              <label>
                Usuario
                <input
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  placeholder="admin"
                />
              </label>

              <label>
                Contraseña
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="1234"
                />
              </label>

              {error ? <p className="auth-error">{error}</p> : null}

              <button type="submit">Entrar</button>
            </form>

            <p className="auth-hint">Demo: usuario admin · contraseña 1234</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
