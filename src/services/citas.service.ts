import type { ClienteInput } from '@/services/clientes.service'
import { api, notifyDataChange } from '@/services/http'
import { type CitaDto, citaDesdeDto, optometriaADto, type RecetaInput } from '@/services/optometria-dto'
import { type OrdenInput, type VentaInput, ventasService } from '@/services/ventas.service'
import type {
  CitaDetalle,
  Comprobante,
  EstadoCita,
  Lensometria,
  MedicamentoRecetado,
  MotivoCita,
  Venta,
} from '@/types'

export interface HorarioInput {
  fecha: string
  hora: string
  motivo: MotivoCita
}

export const citasService = {
  /** GET /citas → la más reciente primero */
  async listar(): Promise<CitaDetalle[]> {
    return (await api.get<CitaDto[]>('/citas')).map(citaDesdeDto)
  },

  /** GET /citas?estado=... (cola de cada módulo, en orden de llegada) */
  async listarPorEstado(estado: EstadoCita): Promise<CitaDetalle[]> {
    return (await api.get<CitaDto[]>(`/citas?estado=${estado}`)).map(citaDesdeDto)
  },

  /** GET /clientes/{id}/historial → todas sus citas, la más reciente primero */
  async historial(clienteId: string): Promise<CitaDetalle[]> {
    return (await api.get<CitaDto[]>(`/clientes/${encodeURIComponent(clienteId)}/historial`)).map(citaDesdeDto)
  },

  /** POST /citas → cita de un cliente registrado; 409 si el horario está ocupado */
  async crear(clienteId: string, horario: HorarioInput): Promise<void> {
    await api.post('/citas', { clienteId, ...horario })
    notifyDataChange()
  },

  /** POST /admision → actualiza los datos del cliente (por su documento) y crea su cita, todo o nada */
  async crearActualizandoCliente(cliente: ClienteInput, horario: HorarioInput): Promise<void> {
    await api.post('/admision', { cliente, ...horario })
    notifyDataChange()
  },

  /** PUT /citas/{id} → cambia fecha, hora o motivo; 409 si el horario está ocupado o la cita ya se está atendiendo */
  async editar(citaId: string, horario: HorarioInput): Promise<void> {
    await api.put(`/citas/${citaId}`, horario)
    notifyDataChange()
  },

  /** POST /citas/{id}/cancelar → queda registrada como cancelada y libera su horario */
  async cancelar(citaId: string): Promise<void> {
    await api.post(`/citas/${citaId}/cancelar`, {})
    notifyDataChange()
  },

  /** PATCH /citas/{id}/estado → deriva al paciente al siguiente módulo */
  async cambiarEstado(citaId: string, estado: EstadoCita): Promise<void> {
    await api.patch(`/citas/${citaId}/estado`, { estado })
    notifyDataChange()
  },

  /** PUT /citas/{id}/optometria → guarda o reemplaza lensometría y refracción; 409 si ya no está en Optometría */
  async guardarOptometria(citaId: string, receta: RecetaInput, lensometria: Lensometria): Promise<void> {
    await api.put(`/citas/${citaId}/optometria`, optometriaADto(receta, lensometria))
    notifyDataChange()
  },

  /** PUT /citas/{id}/medicamentos → guarda o reemplaza la receta; 409 si ya no está en Oftalmología */
  async guardarMedicamentos(citaId: string, medicamentos: MedicamentoRecetado[]): Promise<void> {
    await api.put(`/citas/${citaId}/medicamentos`, { medicamentos })
  },

  /** Registra la venta de la cita con su orden de trabajo, emite el comprobante y la finaliza (POST /ventas) */
  vender(citaId: string, venta: VentaInput, orden: OrdenInput | null): Promise<Comprobante> {
    return ventasService.vender({ ...venta, citaId: Number(citaId), orden })
  },

  /** GET /citas/{id}/venta → null si no compró */
  venta(citaId: string): Promise<Venta | null> {
    return api.get(`/citas/${citaId}/venta`)
  },

  /** POST /citas/{id}/no-compro → solo registra que no compró */
  async finalizarSinCompra(citaId: string): Promise<void> {
    await api.post(`/citas/${citaId}/no-compro`, {})
    notifyDataChange()
  },
}
