/** Fecha local en formato ISO yyyy-MM-dd (sin el desfase de toISOString en UTC). */
export function toIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const hoy = () => toIsoDate()

/** Fecha relativa a hoy (días positivos o negativos). */
export function diasDesdeHoy(dias: number): string {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  return toIsoDate(d)
}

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
