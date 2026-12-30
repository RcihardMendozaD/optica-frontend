/** Fecha local en formato ISO yyyy-MM-dd (sin el desfase de toISOString en UTC). */
export function toIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const hoy = () => toIsoDate()

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** 2026-12-24 → 24/12/2026 */
export function formatFecha(iso?: string): string {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

const fechaLarga = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })
/** 2026-12-24 → jueves, 24 de diciembre */
export const formatFechaLarga = (iso: string) => fechaLarga.format(parseIsoDate(iso))

/** Años cumplidos a hoy; undefined si no hay fecha o es futura. */
export function calcularEdad(nacimiento?: string): number | undefined {
  if (!nacimiento || nacimiento > hoy()) return undefined
  const [y, m, d] = hoy().split('-').map(Number)
  const [ny, nm, nd] = nacimiento.split('-').map(Number)
  return y - ny - (m < nm || (m === nm && d < nd) ? 1 : 0)
}

export function formatEdad(edad?: number): string {
  if (edad === undefined) return '—'
  if (edad === 0) return 'Menor de 1 año'
  return edad === 1 ? '1 año' : `${edad} años`
}

const moneda = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
export const formatMoneda = (n: number) => moneda.format(n)

export const nombreCompleto = (c: { nombres: string; apellidos: string }) =>
  [c.nombres, c.apellidos].filter(Boolean).join(' ')

/** Formato de documentos clínicos: "APELLIDOS, Nombres" */
export const nombreFormal = (c: { nombres: string; apellidos: string }) =>
  c.apellidos ? `${c.apellidos}, ${c.nombres}` : c.nombres

export const iniciales = (c: { nombres: string; apellidos: string }) =>
  `${c.nombres[0] ?? ''}${c.apellidos[0] ?? ''}`.toUpperCase()

/** Texto o guion largo si está vacío */
export const orDash = (v?: string | number | null) =>
  v === undefined || v === null || v === '' ? '—' : String(v)

/** Texto para ordenar y buscar al paciente en una tabla. */
export const textoPaciente = (c: { nombres: string; apellidos: string; documento: string }) => `${nombreCompleto(c)} ${c.documento}`
