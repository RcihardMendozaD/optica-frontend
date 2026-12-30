import type { calcularVenta } from '@/features/ventas/importes'
import { formatMoneda } from '@/lib/format'

/** Subtotal, descuentos, IGV y total a cobrar. */
export function ResumenImportes({ importes: i }: { importes: ReturnType<typeof calcularVenta> }) {
  const filas: [string, number][] = [
    ...(i.descuento > 0 ? ([['Subtotal', i.bruto], ['Descuentos', -i.descuento]] as [string, number][]) : []),
    ['Valor sin IGV', i.base],
    ['IGV', i.igv],
  ]
  return (
    <dl className="space-y-1 text-sm">
      {filas.map(([nombre, valor]) => (
        <div key={nombre} className="flex justify-between gap-6 text-muted-foreground">
          <dt>{nombre}</dt>
          <dd className="tabular-nums">{formatMoneda(valor)}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-6 border-t pt-2 font-semibold">
        <dt>Total</dt>
        <dd className="text-2xl tabular-nums" data-testid="total">{formatMoneda(i.total)}</dd>
      </div>
    </dl>
  )
}
