import { api, USE_MOCKS } from '@/services/http'
import { db, notFound, respond } from '@/services/mock-db'
import type { RecetaDetalle } from '@/types'

export const recetasService = {
  /** GET /recetas → la más reciente primero */
  listar(): Promise<RecetaDetalle[]> {
    if (!USE_MOCKS) return api.get('/recetas')
    return respond(
      [...db.recetas]
        .sort((a, b) => b.fecha.localeCompare(a.fecha))
        .map((r) => ({ ...r, cliente: db.clientes.find((c) => c.id === r.clienteId) ?? notFound('Cliente', r.clienteId) })),
    )
  },
}
