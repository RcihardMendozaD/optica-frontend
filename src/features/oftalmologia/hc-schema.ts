import { ESTRUCTURAS, FONDO_DE_OJO } from '@/features/oftalmologia/catalogos'
import { formatEdad } from '@/lib/format'
import type { CitaDetalle, MedidaOjo } from '@/types'

/**
 * Historia clínica oftalmológica. Es VOLÁTIL: vive solo en el estado del
 * formulario y nunca se envía a los servicios ni a localStorage.
 */
export interface HallazgoOjo {
  normal: boolean
  hallazgos: string[]
  otros: string
}

export interface HistoriaClinicaValues {
  fechaAtencion: string
  paciente: {
    nombre: string
    documento: string
    numeroHistoria: string
    edad: string
    sexo: string
    telefono: string
    ocupacion: string
  }
  rx: {
    od: MedidaOjo
    oi: MedidaOjo
    distanciaPupilar: string
    intermedia: string
    cerca: string
  }
  anamnesis: {
    motivo: string
    patologicos: string
    quirurgicos: string
    rams: string
  }
  /** Clave: `${estructura}_od` | `${estructura}_oi` */
  examen: Record<string, HallazgoOjo>
  pio: { od: string; oi: string; metodo: string }
  diagnosticos: { descripcion: string; codigo: string }[]
  indicaciones: { texto: string }[]
  procedimientos: { texto: string }[]
}

export const hallazgoNormal = (): HallazgoOjo => ({ normal: true, hallazgos: [], otros: '' })

const ojoVacio: MedidaOjo = { esfera: '', cilindro: '', eje: '', agudezaVisual: '' }

export function hcInicial(cita: CitaDetalle): HistoriaClinicaValues {
  const { cliente: c, receta: r } = cita
  const examen: Record<string, HallazgoOjo> = {}
  for (const e of [...ESTRUCTURAS, ...FONDO_DE_OJO]) {
    examen[`${e.id}_od`] = hallazgoNormal()
    examen[`${e.id}_oi`] = hallazgoNormal()
  }
  return {
    fechaAtencion: cita.fecha,
    paciente: {
      nombre: c.apellidos ? `${c.apellidos}, ${c.nombres}` : c.nombres,
      documento: c.documento,
      numeroHistoria: c.numeroHistoria,
      edad: c.edad === undefined ? '' : formatEdad(c.edad),
      sexo: c.sexo ?? '',
      telefono: c.telefono,
      ocupacion: c.ocupacion ?? '',
    },
    rx: {
      od: { ...ojoVacio, ...r?.od },
      oi: { ...ojoVacio, ...r?.oi },
      distanciaPupilar: r?.distanciaPupilar ?? '',
      intermedia: r?.intermedia ?? '',
      cerca: r?.cerca ?? '',
    },
    anamnesis: { motivo: '', patologicos: '', quirurgicos: '', rams: '' },
    examen,
    pio: { od: '', oi: '', metodo: 'Goldmann' },
    diagnosticos: Array.from({ length: 4 }, () => ({ descripcion: '', codigo: '' })),
    indicaciones: Array.from({ length: 3 }, () => ({ texto: '' })),
    procedimientos: Array.from({ length: 3 }, () => ({ texto: '' })),
  }
}

export function resumenHallazgo(h?: HallazgoOjo): string {
  if (!h || h.normal) return 'Sin alteraciones'
  const todo = [...h.hallazgos, h.otros.trim()].filter(Boolean)
  return todo.length ? todo.join(', ') : 'Sin alteraciones'
}
