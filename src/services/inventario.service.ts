import { api, notifyDataChange } from '@/services/http'
import type { Producto } from '@/types'

export type ProductoInput = Omit<Producto, 'id'>

export const inventarioService = {
  /** GET /inventario */
  listar(): Promise<Producto[]> {
    return api.get('/inventario')
  },

  /** POST /inventario → 409 si el código ya existe */
  async registrar(input: ProductoInput): Promise<void> {
    await api.post('/inventario', input)
    notifyDataChange()
  },

  /** PUT /inventario/{id} → 409 si el código ya es de otro producto o si una venta cambió el stock mientras se editaba */
  async editar(producto: Producto, input: ProductoInput): Promise<void> {
    await api.put(`/inventario/${producto.id}`, { ...input, stockAnterior: producto.stock })
    notifyDataChange()
  },

  /** DELETE /inventario/{id} → deja de listarse; la base conserva la fila */
  async eliminar(id: string): Promise<void> {
    await api.delete(`/inventario/${id}`)
    notifyDataChange()
  },
}
