import { apiRequest } from './client'

const solicitar = (ruta, opciones = {}) => apiRequest(`/api/blogs${ruta}`, opciones)

export const listarBlogsPublicos = () => solicitar('')
export const obtenerBlogPublico = id => solicitar(`/${encodeURIComponent(id)}`)
export const listarBlogsAdmin = () => solicitar('/admin')
export const crearBlog = blog => solicitar('', { method: 'POST', body: JSON.stringify(blog) })
export const actualizarBlog = (id, blog) => solicitar(`/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(blog) })
export const eliminarBlog = id => solicitar(`/${encodeURIComponent(id)}`, { method: 'DELETE' })
