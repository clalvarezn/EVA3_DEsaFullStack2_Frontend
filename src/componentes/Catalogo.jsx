/** Catálogo conectado a la API REST de productos de LevelUp Gaming. */
import './Catalogo.css'
import { useEffect, useMemo, useState } from 'react'
import Producto from './Producto'
import { listarProductos } from '../api/productos'

export default function Catalogo({ agregar }) {
  const [busqueda, setBusqueda] = useState('')
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true
    listarProductos()
      .then(datos => { if (activo) setProductos(Array.isArray(datos) ? datos : []) })
      .catch(err => { if (activo) setError(err.message || 'No fue posible cargar los productos.') })
      .finally(() => { if (activo) setCargando(false) })
    return () => { activo = false }
  }, [])

  const lista = useMemo(() => productos.filter(producto =>
    `${producto.nombre || ''} ${producto.descripcion || ''} ${producto.categoria || ''} ${producto.marca || ''}`
      .toLowerCase().includes(busqueda.toLowerCase())
  ), [productos, busqueda])

  return (
    <main className="container section catalogo-page">
      <p className="eyebrow">ENCUENTRA TU EQUIPO</p>
      <h1>Productos</h1>
      <p className="lead">Hardware y accesorios seleccionados para tu setup.</p>
      <input className="search-input" value={busqueda} onChange={evento => setBusqueda(evento.target.value)} placeholder="Buscar productos..." aria-label="Buscar productos" />
      {cargando && <p role="status">Cargando productos...</p>}
      {error && <p className="api-message api-error" role="alert">No pudimos conectar con el catálogo. {error} Comprueba que el backend esté ejecutándose.</p>}
      {!cargando && !error && <div className="product-grid">
        {lista.map(producto => <Producto key={producto.id} producto={producto} onAgregar={agregar} />)}
      </div>}
      {!cargando && !error && !lista.length && <p>{productos.length ? 'No se encontraron productos.' : 'Todavía no hay productos publicados en el catálogo.'}</p>}
    </main>
  )
}
