import { citasService } from '@/services/citas.service'
import { leerLocal, modificarLocal } from '@/services/local-db'
import type { EstadoOrden, OrdenDetalle } from '@/types'

export const ordenesService = {
  /** Sin API todavía: órdenes guardadas en este navegador, la más reciente primero */
  async listar(): Promise<OrdenDetalle[]> {
    const citas = new Map((await citasService.listar()).map((c) => [c.id, c]))
    return leerLocal()
      .ordenes.flatMap((o) => {
        const cita = citas.get(o.citaId)
        return cita ? [{ ...o, cliente: cita.cliente, receta: cita.receta }] : []
      })
      .sort((a, b) => b.id.localeCompare(a.id))
  },

  async cambiarEstado(id: string, estado: EstadoOrden): Promise<void> {
    modificarLocal((db) => {
      const orden = db.ordenes.find((o) => o.id === id)
      if (!orden) throw new Error(`Orden ${id} no encontrada`)
      orden.estado = estado
    })
  },
}
