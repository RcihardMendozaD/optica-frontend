import type { DescuentoInput } from '@/services/ventas.service'

/** Lo que se escribe en el campo de descuento; vacío = sin descuento */
export interface Descuento {
  tipo: DescuentoInput['tipo']
  valor: string
}

export const sinDescuento: Descuento = { tipo: 'monto', valor: '' }

const NUMERO = /^\d{1,6}(\.\d{1,2})?$/
export const importeValido = (v: string) => NUMERO.test(v.trim()) && Number(v) > 0

// Se calcula en céntimos enteros, igual que app/facturacion.py en el backend
const centimos = (soles: number) => Math.round(soles * 100)

function centimosDescuento(d: Descuento, base: number): number {
  if (!NUMERO.test(d.valor.trim())) return 0
  const valor = centimos(Number(d.valor))
  return d.tipo === 'monto' ? valor : Math.floor((base * valor + 5000) / 10_000)
}

/** undefined si está bien */
function error(d: Descuento, base: number): string | undefined {
  if (!d.valor.trim()) return undefined
  if (!NUMERO.test(d.valor.trim())) return 'Ej.: 10 o 10.50'
  if (centimosDescuento(d, base) >= base) return 'Debe ser menor al importe'
}

export interface LineaVenta {
  precio: number
  cantidad: number
  descuento: Descuento
}

export function calcularVenta(lineas: LineaVenta[], global: Descuento, porcentajeIgv = 18) {
  const detalle = lineas.map((l) => {
    const bruto = centimos(l.precio) * l.cantidad
    return { bruto, total: bruto - centimosDescuento(l.descuento, bruto), error: error(l.descuento, bruto) }
  })
  const bruto = detalle.reduce((s, l) => s + l.bruto, 0)
  const suma = detalle.reduce((s, l) => s + l.total, 0)
  const total = suma - centimosDescuento(global, suma)
  const igv = total - Math.round(total / (1 + porcentajeIgv / 100))
  const errorGlobal = suma > 0 ? error(global, suma) : undefined
  return {
    lineas: detalle.map((l) => ({ total: l.total / 100, error: l.error })),
    bruto: bruto / 100,
    descuento: (bruto - total) / 100,
    base: (total - igv) / 100,
    igv: igv / 100,
    total: total / 100,
    errorGlobal,
    valido: !errorGlobal && detalle.every((l) => !l.error),
  }
}

export const descuentoInput = (d: Descuento): DescuentoInput | null =>
  Number(d.valor) > 0 ? { tipo: d.tipo, valor: Number(d.valor) } : null
