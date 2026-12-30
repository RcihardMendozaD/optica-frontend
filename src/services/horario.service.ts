import { api, notifyDataChange } from '@/services/http'
import type { HorarioAtencion } from '@/types'

export const horarioService = {
  /** GET /horario */
  obtener(): Promise<HorarioAtencion> {
    return api.get('/horario')
  },

  /** PUT /horario → solo el administrador; las citas ya registradas se conservan */
  async guardar(horario: HorarioAtencion): Promise<void> {
    await api.put('/horario', horario)
    notifyDataChange()
  },
}
