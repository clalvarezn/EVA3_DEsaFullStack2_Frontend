const AUTH_KEY = 'levelupAuth'
let renovacionEnCurso = null

function sesionExpirada(sesion) {
  return !sesion?.sessionExpiresAt || new Date(sesion.sessionExpiresAt).getTime() <= Date.now()
}

export function obtenerSesion() {
  try {
    const sesion = JSON.parse(sessionStorage.getItem(AUTH_KEY) || 'null')
    if (!sesion?.token || !sesion?.refreshToken ||
        !['ADMIN', 'VENDEDOR'].includes(sesion.rol) || sesionExpirada(sesion)) {
      sessionStorage.removeItem(AUTH_KEY)
      return null
    }
    return sesion
  } catch {
    sessionStorage.removeItem(AUTH_KEY)
    return null
  }
}

export function guardarSesion(datos) {
  if (!datos?.token || !datos?.refreshToken || !datos?.correo ||
      !['ADMIN', 'VENDEDOR'].includes(datos.rol) || !datos?.sessionExpiresAt) {
    throw new Error('El servidor devolvió una respuesta de autenticación no válida.')
  }
  sessionStorage.setItem(AUTH_KEY, JSON.stringify(datos))
}

export function cerrarSesion() {
  const sesion = (() => {
    try { return JSON.parse(sessionStorage.getItem(AUTH_KEY) || 'null') } catch { return null }
  })()
  sessionStorage.removeItem(AUTH_KEY)
  if (sesion?.refreshToken) {
    return fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: sesion.refreshToken }),
    }).catch(() => null)
  }
  return Promise.resolve()
}

export async function renovarSesion() {
  const sesion = obtenerSesion()
  if (!sesion) throw new Error('La sesión expiró. Inicia sesión nuevamente.')
  if (!renovacionEnCurso) {
    renovacionEnCurso = (async () => {
      const respuesta = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: sesion.refreshToken }),
      })
      const datos = await respuesta.json().catch(() => ({}))
      if (!respuesta.ok) throw new Error(datos.detail || datos.message || 'No fue posible renovar la sesión.')
      guardarSesion(datos)
      return datos
    })().finally(() => { renovacionEnCurso = null })
  }
  try {
    return await renovacionEnCurso
  } catch (error) {
    sessionStorage.removeItem(AUTH_KEY)
    window.location.replace('/admin')
    throw error
  }
}

export async function iniciarSesion(correo, password) {
  const respuesta = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo, password }),
  })
  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) {
    throw new Error(datos.detail || datos.message || datos.error || 'No fue posible iniciar sesión. Verifica tus credenciales.')
  }
  guardarSesion(datos)
  return datos
}

export function usuarioActual() {
  const sesion = obtenerSesion()
  return sesion ? { correo: sesion.correo, rol: sesion.rol } : null
}

export function tieneRol(...roles) {
  const sesion = obtenerSesion()
  return !!sesion && roles.includes(sesion.rol)
}
