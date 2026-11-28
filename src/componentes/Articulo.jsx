import { useEffect, useState } from 'react'
import './Articulo.css'
import { obtenerBlogPublico } from '../api/blogs'

export default function Articulo({ id }) {
  const [articulo, setArticulo] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let activo = true
    obtenerBlogPublico(id).then(data => { if (activo) setArticulo(data) })
      .catch(err => { if (activo) setError(err.message || 'Artículo no encontrado.') })
      .finally(() => { if (activo) setCargando(false) })
    return () => { activo = false }
  }, [id])
  return (
    <main className="container section articulo-page">
      <a href="/blogs">← Volver a blogs</a>
      {cargando && <p role="status">Cargando artículo...</p>}
      {!cargando && (error || !articulo) && <p role="alert">{error || 'Artículo no encontrado.'}</p>}
      {articulo && <article className="article">
        <p className="eyebrow">BLOG LEVELUP</p>
        <img className="article-image" src={articulo.imagen} alt={articulo.titulo} />
        <h1>{articulo.titulo}</h1>
        <p className="article-summary">{articulo.resumen}</p>
        <div className="article-content">{articulo.contenido}</div>
      </article>}
    </main>
  )
}
