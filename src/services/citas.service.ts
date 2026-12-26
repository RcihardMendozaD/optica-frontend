import { hoy } from '@/lib/format'
import type { ClienteInput } from '@/services/clientes.service'
import { api, notifyDataChange } from '@/services/http'
import { type CitaDto, citaDesdeDto, optometriaADto, type RecetaInput } from '@/services/optometria-dto'
import { leerLocal, modificarLocal, nextId } from '@/services/local-db'
import type {
  CitaDetalle,
  EstadoCita,
  Lensometria,
  MedicamentoRecetado,
  MetodoPago,
  MotivoCita,
  OrdenTrabajo,
  Venta,
} from '@/types'

export interface HorarioInput {
  fecha: string
  hora: string
  motivo: MotivoCita
}

export type OrdenInput = Omit<OrdenTrabajo, 'id' | 'citaId' | 'clienteId' | 'recetaId' | 'fecha' | 'estado'>

export interface VentaInput {
  monturaId: number
  /** null: solo se lleva la montura */
  lunaId: number | null
  cantidadLunas: number
  metodoPago: MetodoPago
}

/** Añade a las citas de la API lo que por ahora solo se guarda en este navegador. */
function conDatosLocales(citas: CitaDto[]): CitaDetalle[] {
  const { atenciones } = leerLocal()
  return citas.map((dto) => {
    const c = citaDesdeDto(dto)
    const local = atenciones[c.id]
    if (!local) return c
    // Las refracciones anteriores a la API siguen en `local`; si la cita ya trae la suya, manda esa
    return { ...local, ...c, resultadoOptica: c.resultadoOptica ?? local.resultadoOptica }
  })
}

export const citasService = {
  /** GET /citas → la más reciente primero */
  async listar(): Promise<CitaDetalle[]> {
    return conDatosLocales(await api.get('/citas'))
  },

  /** GET /citas?estado=... (cola de cada módulo, en orden de llegada) */
  async listarPorEstado(estado: EstadoCita): Promise<CitaDetalle[]> {
    return conDatosLocales(await api.get(`/citas?estado=${estado}`))
  },

  /** GET /clientes/{id}/historial → todas sus citas, la más reciente primero */
  async historial(clienteId: string): Promise<CitaDetalle[]> {
    return conDatosLocales(await api.get(`/clientes/${encodeURIComponent(clienteId)}/historial`))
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

  /**
   * POST /citas/{id}/venta → descuenta el stock y finaliza la cita; 409 si falta stock.
   * Los medicamentos y la orden de laboratorio (si lleva lunas) quedan en este navegador.
   */
  async vender(cita: CitaDetalle, venta: VentaInput, orden: OrdenInput | null, medicamentos: MedicamentoRecetado[]): Promise<Venta> {
    const registrada = await api.post<Venta>(`/citas/${cita.id}/venta`, venta)
    modificarLocal((db) => {
      if (medicamentos.length) (db.atenciones[cita.id] ??= {}).medicamentos = medicamentos
      if (orden) {
        db.ordenes.push({
          ...orden,
          id: nextId('ORD', db.ordenes.map((o) => o.id), 4),
          citaId: cita.id,
          clienteId: cita.clienteId,
          recetaId: cita.receta?.id,
          fecha: hoy(),
          estado: 'pendiente',
        })
      }
    })
    return registrada
  },

  /** POST /citas/{id}/no-compro → solo registra que no compró. Los medicamentos quedan en este navegador. */
  async finalizarSinCompra(cita: CitaDetalle, medicamentos: MedicamentoRecetado[]): Promise<void> {
    await api.post(`/citas/${cita.id}/no-compro`, {})
    if (medicamentos.length) modificarLocal((db) => void ((db.atenciones[cita.id] ??= {}).medicamentos = medicamentos))
    else notifyDataChange()
  },
}
