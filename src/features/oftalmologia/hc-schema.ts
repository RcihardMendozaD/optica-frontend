import { ESTRUCTURAS, type EstructuraExamen, FONDO_DE_OJO, NORMAL } from '@/features/oftalmologia/catalogos'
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
  /** Solo en las estructuras que la piden (RCD de la papila) */
  medida: string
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

export const hallazgoNormal = (): HallazgoOjo => ({ normal: true, hallazgos: [], otros: '', medida: '' })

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

export function resumenHallazgo(e: EstructuraExamen, h?: HallazgoOjo): string {
  const medida = h?.medida.trim()
  const hallazgos = h && !h.normal ? [...h.hallazgos, h.otros.trim()].filter(Boolean) : []
  if (hallazgos.length) return [...hallazgos, e.medida && medida && `${e.medida}: ${medida}`].filter(Boolean).join(', ')
  const normal = e.normal ?? NORMAL
  // Sin medida, queda el espacio para llenarla a mano
  return e.medida ? `${normal}, ${e.medida}: ${medida || '______'}` : normal
}
