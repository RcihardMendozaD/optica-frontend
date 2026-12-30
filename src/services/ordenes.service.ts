import { api, notifyDataChange } from '@/services/http'
import type { EstadoOrden, OrdenDetalle } from '@/types'
import { recetaDesdeDto, type RecetaDto } from '@/services/optometria-dto'

type OrdenDto = Omit<OrdenDetalle, 'receta'> & { receta?: RecetaDto }

const desdeDto = ({ receta, ...orden }: OrdenDto): OrdenDetalle => ({ ...orden, ...(receta && { receta: recetaDesdeDto(receta) }) })

/** 7 → ORD-0007 */
export const numeroOrden = (id: string) => `ORD-${id.padStart(4, '0')}`

export const ordenesService = {
  /** GET /ordenes → la más reciente primero. Se crean al vender en Óptica */
  async listar(): Promise<OrdenDetalle[]> {
    return (await api.get<OrdenDto[]>('/ordenes')).map(desdeDto)
  },

  /** PATCH /ordenes/{id}/estado */
  async cambiarEstado(id: string, estado: EstadoOrden): Promise<void> {
    await api.patch(`/ordenes/${id}/estado`, { estado })
    notifyDataChange()
  },
}
