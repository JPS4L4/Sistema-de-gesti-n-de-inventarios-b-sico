import { useState, type FormEvent } from 'react'
import { ArrowLeftRight, BarChart3, Eye, EyeOff, Package, Warehouse } from 'lucide-react'

interface LoginScreenProps {
  onLogin: (username: string, password: string) => boolean
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!onLogin(username, password)) setError('Usuario o contraseña incorrectos.')
  }

  return (
    <div className="login">
      <aside className="login__brand">
        <div className="brand">
          <span className="brand__mark">
            <Warehouse size={18} aria-hidden="true" />
          </span>
          <span className="brand__name">Bodega</span>
        </div>
        <div className="login__pitch">
          <p className="login__headline">Existencias claras, movimientos registrados.</p>
          <ul className="login__points">
            <li>
              <Package size={18} aria-hidden="true" /> Catálogo de productos con SKU y proveedor
            </li>
            <li>
              <ArrowLeftRight size={18} aria-hidden="true" /> Entradas y salidas de stock en el historial
            </li>
            <li>
              <BarChart3 size={18} aria-hidden="true" /> Informes de valor y distribución
            </li>
          </ul>
        </div>
      </aside>

      <main className="login__panel">
        <form className="login__form" onSubmit={handleSubmit} noValidate>
          <div className="brand brand--inline">
            <span className="brand__mark">
              <Warehouse size={18} aria-hidden="true" />
            </span>
            <span className="brand__name">Bodega</span>
          </div>
          <div>
            <h1>Iniciar sesión</h1>
            <p className="login__lead">Accede para gestionar tu inventario.</p>
          </div>

          <div className="field">
            <label htmlFor="login-user">Usuario</label>
            <input
              id="login-user"
              className="input"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              autoFocus
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'login-error' : undefined}
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Contraseña</label>
            <div className="input-group">
              <input
                id="login-password"
                className="input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'login-error' : undefined}
              />
              <button
                type="button"
                className="btn btn--ghost btn--icon btn--sm input-group__action"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
              </button>
            </div>
            {error && (
              <p id="login-error" className="field-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <button type="submit" className="btn btn--primary btn--block">
            Entrar
          </button>

          <p className="login__demo">
            Demo: usuario <code>admin</code>, contraseña <code>1234</code>
          </p>
        </form>
      </main>
    </div>
  )
}
