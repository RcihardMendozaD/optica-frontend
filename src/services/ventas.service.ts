import { api } from '@/services/http'
import type { Venta } from '@/types'

export const ventasService = {
  /** GET /ventas → la más reciente primero */
  listar(): Promise<Venta[]> {
    return api.get('/ventas')
  },
}
