/* Pruebas del catálogo conectado al servicio REST. */
import React from 'react'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import Catalogo from '../componentes/Catalogo'

describe('Componente Catalogo', () => {
  const productosPrueba = [
    { id: '1', nombre: 'Teclado RGB Pro', descripcion: 'Teclado mecánico', precio: 79990, imagen: '/teclado.jpg', stock: 5 },
    { id: '2', nombre: 'RTX Gaming Pro', descripcion: 'Tarjeta gráfica', precio: 599990, imagen: '/gpu.jpg', stock: 2 },
  ]

  beforeEach(() => {
    spyOn(window, 'fetch').and.returnValue(Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(productosPrueba),
    }))
  })

  afterEach(() => cleanup())

  it('muestra el título y el campo de búsqueda', () => {
    render(<Catalogo agregar={() => {}} />)
    expect(screen.getByRole('heading', { name: 'Productos' })).toBeTruthy()
    expect(screen.getByRole('textbox', { name: 'Buscar productos' })).toBeTruthy()
  })

  it('carga los productos desde la API y permite filtrarlos', async () => {
    render(<Catalogo agregar={() => {}} />)
    const producto = await screen.findByRole('heading', { name: 'Teclado RGB Pro' })
    expect(producto.textContent).toBe('Teclado RGB Pro')
    expect(screen.getByRole('heading', { name: 'RTX Gaming Pro' })).toBeTruthy()

    fireEvent.change(screen.getByRole('textbox', { name: 'Buscar productos' }), {
      target: { value: 'Teclado RGB Pro' },
    })

    expect(screen.getByRole('heading', { name: 'Teclado RGB Pro' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'RTX Gaming Pro' })).toBeNull()
    expect(window.fetch).toHaveBeenCalled()
  })
})
