import { api, USE_MOCKS } from '@/services/http'
import { db, notFound, respond } from '@/services/mock-db'
import type { VentaDetalle } from '@/types'

export const ventasService = {
  /** GET /ventas → la más reciente primero */
  listar(): Promise<VentaDetalle[]> {
    if (!USE_MOCKS) return api.get('/ventas')
    return respond(
      [...db.ventas]
        .sort((a, b) => b.fecha.localeCompare(a.fecha))
        .map((v) => ({ ...v, cliente: db.clientes.find((c) => c.id === v.clienteId) ?? notFound('Cliente', v.clienteId) })),
    )
  },
}
