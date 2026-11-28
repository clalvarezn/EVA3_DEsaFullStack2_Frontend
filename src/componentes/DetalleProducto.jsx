/** Ficha de producto cargada desde la API REST. */
import './DetalleProducto.css'
import { useEffect, useState } from 'react'
import { obtenerProducto } from '../api/productos'
import { formatoPrecio } from '../data/productos'

export default function DetalleProducto({ id, agregar }) {
  const [producto, setProducto] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true
    setCargando(true)
    setError('')
    obtenerProducto(id)
      .then(datos => { if (activo) setProducto(datos) })
      .catch(err => { if (activo) setError(err.message || 'No fue posible cargar el producto.') })
      .finally(() => { if (activo) setCargando(false) })
    return () => { activo = false }
  }, [id])

  if (cargando) return <main className="container section detalle-producto-page"><p role="status">Cargando producto...</p></main>
  if (error || !producto) return <main className="container section detalle-producto-page">
    <h1>Producto no encontrado</h1>
    {error && <p role="alert">{error}</p>}
    <a href="/productos">Volver a productos</a>
  </main>

  return (
    <main className="container section">
      <a href="/productos">← Volver a productos</a>
      <article className="detail">
        <img src={producto.imagen} alt={producto.nombre} onError={evento => { evento.currentTarget.style.visibility = 'hidden' }} />
        <div>
          <p className="eyebrow">{producto.categoria || 'HARDWARE PC'}</p>
          <h1>{producto.nombre}</h1>
          <p>{producto.detalle || producto.descripcion}</p>
          <h2>{formatoPrecio(producto.precio)}</h2>
          {producto.marca && <p>Marca: {producto.marca}</p>}
          <p>Stock disponible: {producto.stock ?? 'No informado'}</p>
          <button className="btn" onClick={() => agregar(producto)} disabled={Number(producto.stock) <= 0}>Añadir al carrito</button>
          {Number(producto.stock) <= 0 && <p>Producto sin stock disponible.</p>}
        </div>
      </article>
    </main>
  )
}
