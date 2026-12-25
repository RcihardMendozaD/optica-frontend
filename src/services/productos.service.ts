import { api, USE_MOCKS } from '@/services/http'
import { db, respond } from '@/services/mock-db'
import type { Producto } from '@/types'

export const productosService = {
  /** GET /productos */
  listar(): Promise<Producto[]> {
    if (!USE_MOCKS) return api.get('/productos')
    return respond(db.productos)
  },
}
