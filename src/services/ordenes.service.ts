import { api, USE_MOCKS } from '@/services/http'
import { commit, db, notFound, respond } from '@/services/mock-db'
import type { EstadoOrden, OrdenDetalle, OrdenTrabajo } from '@/types'

function detalle(o: OrdenTrabajo): OrdenDetalle {
  return {
    ...o,
    cliente: db.clientes.find((c) => c.id === o.clienteId) ?? notFound('Cliente', o.clienteId),
    receta: db.recetas.find((r) => r.id === o.recetaId),
  }
}

export const ordenesService = {
  /** GET /ordenes → la más reciente primero */
  listar(): Promise<OrdenDetalle[]> {
    if (!USE_MOCKS) return api.get('/ordenes')
    return respond([...db.ordenes].sort((a, b) => b.id.localeCompare(a.id)).map(detalle))
  },

  /** PATCH /ordenes/{id}/estado */
  async cambiarEstado(id: string, estado: EstadoOrden): Promise<OrdenDetalle> {
    if (!USE_MOCKS) return api.patch(`/ordenes/${id}/estado`, { estado })
    const orden = db.ordenes.find((o) => o.id === id) ?? notFound('Orden', id)
    orden.estado = estado
    commit()
    return respond(detalle(orden))
  },
}
