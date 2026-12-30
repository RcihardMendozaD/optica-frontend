import { hoy, nombreCompleto, parseIsoDate, toIsoDate } from '@/lib/format'
import type { CitaDetalle, MetodoPago, Venta } from '@/types'

export const PERIODOS = { hoy: 'Hoy', dias7: '7 días', dias30: '30 días', anio: 'Este año' } as const
export type Periodo = keyof typeof PERIODOS

export interface Barra {
  clave: string
  /** Bajo la columna */
  etiqueta: string
  /** En el detalle */
  titulo: string
  total: number
  ventas: number
}

const DIAS = { hoy: 1, dias7: 7, dias30: 30 } as const
const mesCorto = new Intl.DateTimeFormat('es-PE', { month: 'short' })
const mesLargo = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric' })
const diaCorto = new Intl.DateTimeFormat('es-PE', { weekday: 'short', day: 'numeric' })
const diaLargo = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })

const haceDias = (n: number) => {
  const d = parseIsoDate(hoy())
  d.setDate(d.getDate() - n)
  return toIsoDate(d)
}

const sumar = (ventas: Venta[]) => ventas.reduce((acc, v) => acc + v.totalNeto, 0)

/** Fechas del periodo y del anterior, que dura lo mismo */
function rangos(periodo: Periodo) {
  if (periodo === 'anio') {
    const anio = Number(hoy().slice(0, 4))
    return { desde: `${anio}-01-01`, antesDesde: `${anio - 1}-01-01`, antesHasta: `${anio - 1}${hoy().slice(4)}` }
  }
  const dias = DIAS[periodo]
  return { desde: haceDias(dias - 1), antesDesde: haceDias(2 * dias - 1), antesHasta: haceDias(dias) }
}

function serie(ventas: Venta[], periodo: Periodo): Barra[] {
  const columnas = periodo === 'dias30' ? 30 : 7 // «Hoy» se ve junto a los días anteriores
  const claves: Omit<Barra, 'total' | 'ventas'>[] =
    periodo === 'anio'
      ? Array.from({ length: Number(hoy().slice(5, 7)) }, (_, m) => {
          const d = new Date(Number(hoy().slice(0, 4)), m, 1)
          return { clave: toIsoDate(d).slice(0, 7), etiqueta: mesCorto.format(d), titulo: mesLargo.format(d) }
        })
      : Array.from({ length: columnas }, (_, i) => {
          const clave = haceDias(columnas - 1 - i)
          const d = parseIsoDate(clave)
          return { clave, etiqueta: periodo === 'dias30' ? String(d.getDate()) : diaCorto.format(d), titulo: diaLargo.format(d) }
        })
  return claves.map((c) => {
    const suyas = ventas.filter((v) => v.fecha.startsWith(c.clave))
    return { ...c, total: sumar(suyas), ventas: suyas.length }
  })
}

/** Un paciente cuenta una sola vez en cada grupo */
const unicos = (citas: CitaDetalle[]) => [...new Map(citas.map((c) => [c.clienteId, c])).values()]

export function resumirVentas(todas: Venta[], citas: CitaDetalle[], periodo: Periodo) {
  const { desde, antesDesde, antesHasta } = rangos(periodo)
  const vigentes = todas.filter((v) => v.estado === 'completada')
  const ventas = vigentes.filter((v) => v.fecha >= desde)
  const total = sumar(ventas)

  const conCita = new Set(ventas.map((v) => v.citaId))
  const productos = new Map<string, { codigo: string; nombre: string; unidades: number }>()
  for (const i of ventas.flatMap((v) => v.items)) {
    const p = productos.get(i.productoId) ?? { codigo: i.codigo, nombre: i.descripcion, unidades: 0 }
    productos.set(i.productoId, { ...p, unidades: p.unidades + i.cantidad })
  }
  const pagos = new Map<MetodoPago, number>()
  for (const v of ventas) pagos.set(v.metodoPago, (pagos.get(v.metodoPago) ?? 0) + v.totalNeto)

  return {
    total,
    totalAnterior: sumar(vigentes.filter((v) => v.fecha >= antesDesde && v.fecha <= antesHasta)),
    ventas: ventas.length,
    directas: ventas.filter((v) => !v.citaId).length,
    ticket: ventas.length ? total / ventas.length : 0,
    // La compra cuenta el día de la venta; "no compró", el día de la cita
    compraron: unicos(citas.filter((c) => conCita.has(c.id))).length,
    noCompraron: unicos(citas.filter((c) => c.resultadoOptica === 'NO_COMPRO' && c.fecha >= desde)).length,
    /** Siguen en Óptica sin cerrar, sean del día que sean; el que más espera, primero */
    enEspera: unicos(citas.filter((c) => c.estado === 'optica')).sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`)),
    serie: serie(vigentes, periodo),
    pagos: [...pagos].map(([nombre, valor]) => ({ nombre, valor })).sort((a, b) => b.valor - a.valor),
    productos: [...productos.values()].sort((a, b) => b.unidades - a.unidades).slice(0, 5),
  }
}

export function tiempoEsperando(fecha: string): string {
  const dias = Math.round((parseIsoDate(hoy()).getTime() - parseIsoDate(fecha).getTime()) / 86_400_000)
  return dias <= 0 ? 'desde hoy' : dias === 1 ? 'desde ayer' : `hace ${dias} días`
}

export const nombrePaciente = (c: CitaDetalle) => nombreCompleto(c.cliente)
