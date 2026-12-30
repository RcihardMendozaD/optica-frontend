import { api } from '@/services/http'
import type { Doctor } from '@/types'

export const doctoresService = {
  /** GET /doctores?estado=Activo → los que pueden atender */
  listarActivos(): Promise<Doctor[]> {
    return api.get('/doctores?estado=Activo')
  },
}
