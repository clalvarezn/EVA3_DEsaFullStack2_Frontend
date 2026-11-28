import { useEffect, useState } from 'react'
import './Blogs.css'
import { listarBlogsPublicos } from '../api/blogs'

export default function Blogs() {
  const [articulos, setArticulos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let activo = true
    listarBlogsPublicos().then(data => { if (activo) setArticulos(Array.isArray(data) ? data : []) })
      .catch(err => { if (activo) setError(err.message || 'No fue posible cargar los artículos.') })
      .finally(() => { if (activo) setCargando(false) })
    return () => { activo = false }
  }, [])
  return (
    <main className="container section">
      <p className="eyebrow">NOTICIAS Y CONSEJOS</p>
      <h1>Blogs y Noticias</h1>
      {cargando && <p role="status">Cargando artículos...</p>}
      {error && <p role="alert">{error}</p>}
      {!cargando && !error && articulos.length === 0 && <p>Pronto encontrarás nuevos artículos.</p>}
      <div className="blog-grid">
        {articulos.map(articulo => (
          <article className="about-card" key={articulo.id}>
            <img className="blog-image" src={articulo.imagen} alt={articulo.titulo} loading="lazy" />
            <h2>{articulo.titulo}</h2>
            <p>{articulo.resumen}</p>
            <a className="btn-small" href={`/blogs/${articulo.id}`}>Leer artículo</a>
          </article>
        ))}
      </div>
    </main>
  )
}
