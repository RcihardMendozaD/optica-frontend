import { hoy } from '@/lib/format'
import { api, USE_MOCKS } from '@/services/http'
import { commit, db, nextId, notFound, respond } from '@/services/mock-db'
import type {
  Cita,
  CitaDetalle,
  Cliente,
  EstadoCita,
  Lensometria,
  MedicamentoRecetado,
  MotivoCita,
  OrdenTrabajo,
  Receta,
  ResultadoOptica,
} from '@/types'

export interface AdmisionInput {
  cliente: Omit<Cliente, 'id' | 'numeroHistoria' | 'fechaRegistro'>
  fecha: string
  hora: string
  motivo: MotivoCita
}

export type RecetaInput = Omit<Receta, 'id' | 'clienteId' | 'citaId'>
export type OrdenInput = Omit<OrdenTrabajo, 'id' | 'citaId' | 'clienteId' | 'recetaId' | 'fecha' | 'estado'>

/** Estados que cierran una atención y pasan al historial del paciente */
export const ESTADOS_CERRADOS: EstadoCita[] = ['alta', 'control', 'finalizado']

function detalle(cita: Cita): CitaDetalle {
  return {
    ...cita,
    cliente: db.clientes.find((c) => c.id === cita.clienteId) ?? notFound('Cliente', cita.clienteId),
    receta: db.recetas.find((r) => r.id === cita.recetaId),
  }
}

function citaOrFail(id: string): Cita {
  return db.citas.find((c) => c.id === id) ?? notFound('Cita', id)
}

const porFechaHora = (a: Cita, b: Cita) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`)

export const citasService = {
  /** GET /citas */
  listar(): Promise<CitaDetalle[]> {
    if (!USE_MOCKS) return api.get('/citas')
    return respond([...db.citas].sort(porFechaHora).reverse().map(detalle))
  },

  /** GET /citas?estado=... (cola de cada módulo, en orden de llegada) */
  listarPorEstado(estado: EstadoCita): Promise<CitaDetalle[]> {
    if (!USE_MOCKS) return api.get(`/citas?estado=${estado}`)
    return respond(db.citas.filter((c) => c.estado === estado).sort(porFechaHora).map(detalle))
  },

  /** GET /citas/{id} */
  obtener(id: string): Promise<CitaDetalle> {
    if (!USE_MOCKS) return api.get(`/citas/${id}`)
    return respond(detalle(citaOrFail(id)))
  },

  /** GET /clientes/{id}/historial → atenciones cerradas, la más reciente primero */
  historial(clienteId: string): Promise<CitaDetalle[]> {
    if (!USE_MOCKS) return api.get(`/clientes/${clienteId}/historial`)
    return respond(
      db.citas
        .filter((c) => c.clienteId === clienteId && (ESTADOS_CERRADOS.includes(c.estado) || c.resultadoOptica))
        .sort(porFechaHora)
        .reverse()
        .map(detalle),
    )
  },

  /**
   * POST /admision → registra (o actualiza) al paciente por su documento
   * y crea la cita, que entra a la cola de Optometría.
   */
  async registrarAdmision(input: AdmisionInput): Promise<CitaDetalle> {
    if (!USE_MOCKS) return api.post('/admision', input)

    let cliente = db.clientes.find((c) => c.documento === input.cliente.documento)
    if (cliente) {
      Object.assign(cliente, input.cliente)
    } else {
      const id = nextId('CLI', db.clientes)
      cliente = {
        ...input.cliente,
        id,
        numeroHistoria: `HC-${id.replace(/\D/g, '').padStart(6, '0')}`,
        fechaRegistro: hoy(),
      }
      db.clientes.push(cliente)
    }

    const cita: Cita = {
      id: nextId('CIT', db.citas),
      clienteId: cliente.id,
      fecha: input.fecha,
      hora: input.hora,
      motivo: input.motivo,
      estado: 'optometria',
    }
    db.citas.push(cita)
    commit()
    return respond(detalle(cita))
  },

  /** PUT /citas/{id}/optometria → guarda refracción y lensometría */
  async guardarOptometria(citaId: string, receta: RecetaInput, lensometria: Lensometria): Promise<CitaDetalle> {
    if (!USE_MOCKS) return api.put(`/citas/${citaId}/optometria`, { receta, lensometria })

    const cita = citaOrFail(citaId)
    const existente = db.recetas.find((r) => r.id === cita.recetaId)
    if (existente) {
      Object.assign(existente, receta)
    } else {
      const nueva: Receta = { ...receta, id: nextId('REC', db.recetas), clienteId: cita.clienteId, citaId }
      db.recetas.push(nueva)
      cita.recetaId = nueva.id
    }
    cita.lensometria = lensometria
    commit()
    return respond(detalle(cita))
  },

  /** PATCH /citas/{id}/estado → deriva al paciente al siguiente módulo */
  async cambiarEstado(citaId: string, estado: EstadoCita): Promise<CitaDetalle> {
    if (!USE_MOCKS) return api.patch(`/citas/${citaId}/estado`, { estado })
    const cita = citaOrFail(citaId)
    cita.estado = estado
    commit()
    return respond(detalle(cita))
  },

  /**
   * POST /citas/{id}/optica → cierra la atención en Óptica.
   * La receta de medicamentos se guarda en la cita, haya comprado o no.
   * Si compró, se genera la orden de laboratorio para el fabricante.
   */
  async finalizarOptica(
    citaId: string,
    resultado: ResultadoOptica,
    orden: OrdenInput,
    medicamentos: MedicamentoRecetado[],
  ): Promise<CitaDetalle> {
    if (!USE_MOCKS) return api.post(`/citas/${citaId}/optica`, { resultado, orden, medicamentos })

    const cita = citaOrFail(citaId)
    cita.resultadoOptica = resultado
    cita.medicamentos = medicamentos
    cita.estado = 'finalizado'
    if (resultado === 'COMPRO') {
      db.ordenes.push({
        ...orden,
        id: nextId('ORD', db.ordenes, 4),
        citaId,
        clienteId: cita.clienteId,
        recetaId: cita.recetaId,
        fecha: hoy(),
        estado: 'pendiente',
      })
    }
    commit()
    return respond(detalle(cita))
  },
}
