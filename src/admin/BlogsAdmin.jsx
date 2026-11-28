import { useCallback, useEffect, useState } from 'react'
import { actualizarBlog, crearBlog, eliminarBlog, listarBlogsAdmin } from '../api/blogs'

const VACIO = { titulo: '', resumen: '', imagen: '', contenido: '', publicado: false }
export default function BlogsAdmin() {
  const [blogs, setBlogs] = useState([])
  const [form, setForm] = useState(VACIO)
  const [editando, setEditando] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const cargar = useCallback(async () => {
    setCargando(true); setError('')
    try { const data = await listarBlogsAdmin(); setBlogs(Array.isArray(data) ? data : []) }
    catch (e) { setError(e.message || 'No fue posible cargar los blogs.') }
    finally { setCargando(false) }
  }, [])
  useEffect(() => { cargar() }, [cargar])
  const cambiar = e => setForm(actual => ({ ...actual, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const limpiar = () => { setForm(VACIO); setEditando(null) }
  const editar = blog => { setEditando(blog.id); setForm({ titulo: blog.titulo || '', resumen: blog.resumen || '', imagen: blog.imagen || '', contenido: blog.contenido || '', publicado: !!blog.publicado }); setMensaje('') }
  const guardar = async e => {
    e.preventDefault(); setGuardando(true); setError(''); setMensaje('')
    try {
      if (editando) await actualizarBlog(editando, form); else await crearBlog(form)
      setMensaje(editando ? 'Artículo actualizado.' : 'Artículo creado.'); limpiar(); await cargar()
    } catch (err) { setError(err.message || 'No fue posible guardar el artículo.') }
    finally { setGuardando(false) }
  }
  const eliminar = async blog => {
    if (!window.confirm(`¿Eliminar el artículo "${blog.titulo}"?`)) return
    try { await eliminarBlog(blog.id); setMensaje('Artículo eliminado.'); if (editando === blog.id) limpiar(); await cargar() }
    catch (e) { setError(e.message || 'No fue posible eliminar el artículo.') }
  }
  return <section className="admin-panel" id="admin-blogs">
    <div className="admin-section-heading"><div><h2>Administrar blogs</h2><p>Crea y gestiona los artículos que aparecen en la sección pública.</p></div><button className="admin-secondary-btn" type="button" onClick={cargar} disabled={cargando}>Actualizar</button></div>
    {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
    {mensaje && <p className="admin-alert admin-alert-success" role="status">{mensaje}</p>}
    <form className="admin-blog-form" onSubmit={guardar}>
      <h3>{editando ? 'Editar artículo' : 'Nuevo artículo'}</h3>
      <label>Título<input name="titulo" value={form.titulo} onChange={cambiar} maxLength="160" required /></label>
      <label>Resumen<textarea name="resumen" value={form.resumen} onChange={cambiar} maxLength="600" rows="3" required /></label>
      <label>URL de imagen<input name="imagen" type="url" value={form.imagen} onChange={cambiar} placeholder="https://..." required /></label>
      <label>Contenido completo<textarea name="contenido" value={form.contenido} onChange={cambiar} rows="7" required /></label>
      <label className="admin-blog-publish"><input type="checkbox" name="publicado" checked={form.publicado} onChange={cambiar} /> Publicar artículo (visible para todos)</label>
      <div className="admin-form-actions"><button className="admin-primary-btn" disabled={guardando}>{guardando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear artículo'}</button>{editando && <button type="button" className="admin-secondary-btn" onClick={limpiar}>Cancelar</button>}</div>
    </form>
    <h3>Artículos registrados ({blogs.length})</h3>
    {cargando ? <p>Cargando artículos...</p> : blogs.length === 0 ? <p>No hay artículos registrados.</p> : <div className="admin-blog-list">{blogs.map(blog => <article key={blog.id} className="admin-blog-item"><img src={blog.imagen} alt=""/><div className="admin-blog-info"><strong>{blog.titulo}</strong><span>{blog.publicado ? 'Publicado' : 'Borrador'}</span></div><div className="admin-row-actions"><button type="button" onClick={() => editar(blog)}>Editar</button><button type="button" className="danger" onClick={() => eliminar(blog)}>Eliminar</button></div></article>)}</div>}
  </section>
}
