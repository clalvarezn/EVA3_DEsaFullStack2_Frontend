import { apiRequest } from './client'

const solicitar = (ruta, opciones = {}) => apiRequest(`/api/productos${ruta}`, opciones)

export const listarProductos = () => solicitar('')
export const obtenerProducto = id => solicitar(`/${encodeURIComponent(id)}`)
export const crearProducto = producto => solicitar('', { method: 'POST', body: JSON.stringify(producto) })
export const actualizarProducto = (id, producto) => solicitar(`/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(producto) })
export const eliminarProducto = id => solicitar(`/${encodeURIComponent(id)}`, { method: 'DELETE' })
export const listarStockCritico = () => solicitar('/stock-critico')
