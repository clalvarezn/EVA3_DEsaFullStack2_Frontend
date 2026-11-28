import './AdminLogin.css'
import { useEffect, useState } from 'react'
import './admin.css'
import { iniciarSesion, obtenerSesion } from '../api/auth'

export default function AdminLogin() {
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  useEffect(() => {
    const sesion = obtenerSesion()
    if (sesion && ['ADMIN', 'VENDEDOR'].includes(sesion.rol)) window.location.replace('/admin/dashboard')
  }, [])

  async function ingresar(evento) {
    evento.preventDefault()
    setMensaje('')
    setCargando(true)
    const datos = new FormData(evento.currentTarget)
    try {
      await iniciarSesion(String(datos.get('correo') || '').trim(), String(datos.get('password') || ''))
      window.location.replace('/admin/dashboard')
    } catch (error) {
      setMensaje(error.message || 'No fue posible iniciar sesión.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={ingresar}>
        <h1>Iniciar sesión</h1>
        <p>Acceso seguro al panel de LevelUp Gaming.</p>
        <label htmlFor="admin-correo">Correo</label>
        <input id="admin-correo" name="correo" type="email" autoComplete="username" required />
        <label htmlFor="admin-password">Contraseña</label>
        <input id="admin-password" name="password" type="password" autoComplete="current-password" required />
        <button className="admin-primary-btn" type="submit" disabled={cargando}>
          {cargando ? 'Validando...' : 'Ingresar'}
        </button>
        {mensaje && <p className="admin-login-error" role="alert">{mensaje}</p>}
      </form>
    </main>
  )
}
