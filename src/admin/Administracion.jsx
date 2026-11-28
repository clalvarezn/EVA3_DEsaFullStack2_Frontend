/** Panel administrativo conectado al CRUD REST de productos. */
import './Administracion.css'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { obtenerSesion, cerrarSesion } from '../api/auth'
import BlogsAdmin from './BlogsAdmin'
import {
  listarProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  listarStockCritico,
} from '../api/productos'

const FORMULARIO_VACIO = {
  nombre: '', descripcion: '', precio: '', imagen: '', detalle: '',
  categoria: '', marca: '', stock: '10',
}

const precioCLP = valor => Number(valor || 0).toLocaleString('es-CL', {
  style: 'currency', currency: 'CLP', maximumFractionDigits: 0,
})

export default function Administracion() {
  const [productos, setProductos] = useState([])
  const [stockCritico, setStockCritico] = useState([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO)
  const [productoEditando, setProductoEditando] = useState(null)

  const sesion = obtenerSesion()
  const esAdmin = sesion?.rol === 'ADMIN'
  useEffect(() => {
    if (!sesion || !['ADMIN', 'VENDEDOR'].includes(sesion.rol)) window.location.replace('/admin')
  }, [])

  const cargarDatos = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      const [lista, criticos] = await Promise.all([listarProductos(), listarStockCritico()])
      setProductos(Array.isArray(lista) ? lista : [])
      setStockCritico(Array.isArray(criticos) ? criticos : [])
    } catch (err) {
      setError(err.message || 'No fue posible cargar los productos.')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => { cargarDatos() }, [cargarDatos])

  const totalUnidades = useMemo(
    () => productos.reduce((total, producto) => total + Number(producto.stock || 0), 0),
    [productos],
  )

  const cambiarCampo = evento => {
    const { name, value } = evento.target
    setFormulario(actual => ({ ...actual, [name]: value }))
  }

  const limpiarFormulario = () => {
    setFormulario(FORMULARIO_VACIO)
    setProductoEditando(null)
  }

  const editar = producto => {
    setProductoEditando(producto.id)
    setFormulario({
      nombre: producto.nombre || '',
      descripcion: producto.descripcion || '',
      precio: String(producto.precio ?? ''),
      imagen: producto.imagen || '',
      detalle: producto.detalle || '',
      categoria: producto.categoria || '',
      marca: producto.marca || '',
      stock: String(producto.stock ?? 0),
    })
    setMensaje('')
    document.getElementById('admin-product-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const guardar = async evento => {
    evento.preventDefault()
    setGuardando(true)
    setError('')
    setMensaje('')
    const producto = {
      ...formulario,
      precio: Number(formulario.precio),
      stock: Number(formulario.stock),
    }
    try {
      if (productoEditando) {
        await actualizarProducto(productoEditando, { ...producto, id: productoEditando })
        setMensaje('Producto actualizado correctamente.')
      } else {
        await crearProducto(producto)
        setMensaje('Producto creado correctamente.')
      }
      limpiarFormulario()
      await cargarDatos()
    } catch (err) {
      setError(err.message || 'No fue posible guardar el producto.')
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async producto => {
    if (!window.confirm(`¿Seguro que deseas eliminar "${producto.nombre}"?`)) return
    setError('')
    setMensaje('')
    try {
      await eliminarProducto(producto.id)
      setMensaje(`Se eliminó ${producto.nombre}.`)
      if (productoEditando === producto.id) limpiarFormulario()
      await cargarDatos()
    } catch (err) {
      setError(err.message || 'No fue posible eliminar el producto.')
    }
  }

  const salir = () => { cerrarSesion(); window.location.replace('/admin') }

  if (!sesion || !['ADMIN', 'VENDEDOR'].includes(sesion.rol)) return null

  return <div className="admin-layout">
    <header className="admin-topbar">
      <a className="admin-brand" href="/admin/dashboard">LEVEL<span>UP</span> ADMIN</a>
      <div className="admin-top-actions">
        <a href="/" className="admin-store-link">Ver tienda</a>
        <span className="admin-session-user">{sesion.correo} · {sesion.rol}</span><button onClick={salir}>Cerrar sesión</button>
      </div>
    </header>
    <nav className="admin-sidebar">
      <a href="/admin/dashboard" aria-current="page">▦ Dashboard</a>
      <a href="/productos">▣ Productos de la tienda</a>
      <a href="/">↗ Ver tienda</a>
    </nav>

    <main className="admin-main">
      <p className="admin-eyebrow">LEVELUP GAMING / ADMINISTRACIÓN</p>
      <h1>Panel administrativo</h1>
      <p className="admin-intro">{esAdmin ? 'Gestiona el catálogo y las existencias almacenadas en MongoDB Atlas.' : 'Consulta el catálogo y las existencias disponibles.'}</p>

      <section className="admin-stats" aria-label="Resumen del inventario">
        <article><span>Productos en catálogo</span><strong>{productos.length}</strong></article>
        <article><span>Unidades disponibles</span><strong>{totalUnidades}</strong></article>
        <article><span>Productos con stock crítico</span><strong className={stockCritico.length ? 'admin-warning-number' : ''}>{stockCritico.length}</strong></article>
      </section>

      {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
      {mensaje && <p className="admin-alert admin-alert-success" role="status">{mensaje}</p>}

      {esAdmin && <section className="admin-panel" id="admin-product-form">
        <div className="admin-section-heading">
          <div><h2>{productoEditando ? 'Editar producto' : 'Agregar producto'}</h2><p>Los cambios se guardan directamente en la API y MongoDB Atlas.</p></div>
          {productoEditando && <button className="admin-secondary-btn" type="button" onClick={limpiarFormulario}>Cancelar edición</button>}
        </div>
        <form className="admin-product-form" onSubmit={guardar}>
          <label>Nombre<input name="nombre" value={formulario.nombre} onChange={cambiarCampo} maxLength="120" required /></label>
          <label>Precio (CLP)<input name="precio" type="number" min="1" step="1" value={formulario.precio} onChange={cambiarCampo} required /></label>
          <label>Categoría<input name="categoria" value={formulario.categoria} onChange={cambiarCampo} /></label>
          <label>Marca<input name="marca" value={formulario.marca} onChange={cambiarCampo} /></label>
          <label>Stock<input name="stock" type="number" min="0" step="1" value={formulario.stock} onChange={cambiarCampo} required /></label>
          <label className="admin-field-wide">URL de imagen<input name="imagen" type="url" value={formulario.imagen} onChange={cambiarCampo} required /></label>
          <label className="admin-field-wide">Descripción<input name="descripcion" value={formulario.descripcion} onChange={cambiarCampo} maxLength="500" required /></label>
          <label className="admin-field-wide">Detalle<textarea name="detalle" rows="3" value={formulario.detalle} onChange={cambiarCampo} /></label>
          <div className="admin-form-actions"><button className="admin-primary-btn" type="submit" disabled={guardando}>{guardando ? 'Guardando...' : productoEditando ? 'Guardar cambios' : 'Crear producto'}</button></div>
        </form>
      </section>}

      <section className="admin-panel">
        <div className="admin-section-heading">
          <div><h2>Inventario de productos</h2><p>Listado actualizado desde el backend.</p></div>
          <button className="admin-secondary-btn" type="button" onClick={cargarDatos} disabled={cargando}>{cargando ? 'Actualizando...' : 'Actualizar listado'}</button>
        </div>
        {cargando ? <p role="status">Cargando inventario...</p> : productos.length === 0 ? <p>No hay productos registrados.</p> :
          <div className="admin-table-wrap"><table>
            <thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th>{esAdmin && <th>Acciones</th>}</tr></thead>
            <tbody>{productos.map(producto => <tr key={producto.id}>
              <td><div className="admin-product-cell"><img src={producto.imagen} alt="" onError={e => { e.currentTarget.style.visibility = 'hidden' }} /><span>{producto.nombre}</span></div></td>
              <td>{producto.categoria || '—'}</td>
              <td>{precioCLP(producto.precio)}</td>
              <td>{producto.stock ?? 0}</td>
              <td><span className={`admin-stock-pill ${Number(producto.stock) <= 3 ? 'critical' : 'available'}`}>{Number(producto.stock) <= 3 ? 'Stock crítico' : 'Disponible'}</span></td>
              {esAdmin && <td><div className="admin-row-actions"><button type="button" onClick={() => editar(producto)}>Editar</button><button type="button" className="danger" onClick={() => eliminar(producto)}>Eliminar</button></div></td>}
            </tr>)}</tbody>
          </table></div>}
      </section>

      {esAdmin && <BlogsAdmin />}

      <section className="admin-panel">
        <h2>Alertas de stock crítico</h2>
        <p>Productos con 3 unidades o menos.</p>
        {stockCritico.length === 0 ? <p>No hay productos con stock crítico.</p> : <ul className="admin-critical-list">{stockCritico.map(producto => <li key={producto.id}><span>{producto.nombre}</span><strong>{producto.stock} unidades</strong></li>)}</ul>}
      </section>
    </main>
  </div>
}
