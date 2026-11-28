import { obtenerSesion, renovarSesion, cerrarSesion } from './auth'

export async function apiRequest(url, opciones = {}, reintentar = true) {
  let sesion = obtenerSesion()

  // Renueva antes de enviar si el JWT de acceso ya venció, sin superar las 8 horas de sesión.
  if (sesion) {
    try {
      const payload = JSON.parse(atob(sesion.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
      if (!payload.exp || payload.exp * 1000 <= Date.now() + 5000) {
        sesion = await renovarSesion()
      }
    } catch (error) {
      if (!obtenerSesion()) throw error
      sesion = await renovarSesion()
    }
  }

  const headers = { 'Content-Type': 'application/json', ...opciones.headers }
  if (sesion?.token) headers.Authorization = `Bearer ${sesion.token}`
  let respuesta = await fetch(url, { ...opciones, headers })

  // Si el backend rechaza el access token, renueva una sola vez y repite la petición original.
  if (respuesta.status === 401 && sesion && reintentar) {
    try {
      const nuevaSesion = await renovarSesion()
      const nuevosHeaders = { ...headers, Authorization: `Bearer ${nuevaSesion.token}` }
      respuesta = await fetch(url, { ...opciones, headers: nuevosHeaders })
    } catch (error) {
      await cerrarSesion()
      window.location.replace('/admin')
      throw new Error('Tu sesión expiró. Inicia sesión nuevamente.')
    }
  }

  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status}: ${respuesta.statusText}`
    try {
      const contenido = await respuesta.json()
      mensaje = contenido.detail || contenido.message || contenido.error || mensaje
    } catch { /* La respuesta puede no contener JSON. */ }

    if (respuesta.status === 401 && sesion) {
      await cerrarSesion()
      window.location.replace('/admin')
      mensaje = 'Tu sesión expiró. Inicia sesión nuevamente.'
    } else if (respuesta.status === 403) {
      mensaje = 'Tu perfil no tiene permisos para realizar esta operación.'
    }
    throw new Error(mensaje)
  }
  if (respuesta.status === 204) return null
  return respuesta.json()
}
