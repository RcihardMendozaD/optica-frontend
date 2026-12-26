import { citasService } from '@/services/citas.service'
import type { RecetaDetalle } from '@/types'

export const recetasService = {
  /** Refracciones de las citas (GET /citas), la más reciente primero */
  async listar(): Promise<RecetaDetalle[]> {
    return (await citasService.listar()).flatMap(({ receta, cliente }) => (receta ? [{ ...receta, cliente }] : []))
  },
}
