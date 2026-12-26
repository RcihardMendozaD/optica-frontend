import { ShoppingBagIcon } from 'lucide-react'
import { Seccion } from '@/components/shared/Seccion'
import { useQuery } from '@/hooks/use-query'
import { formatFecha, formatMoneda } from '@/lib/format'
import { ventasService } from '@/services/ventas.service'
import type { CitaDetalle } from '@/types'

const aviso = 'rounded-lg border border-dashed p-4 text-sm text-muted-foreground'

/** Lo que se llevó el paciente en una atención ya finalizada. */
export function ResumenVenta({ cita }: { cita: CitaDetalle }) {
  const compro = cita.resultadoOptica === 'COMPRO'
  const { data, loading } = useQuery(async () => (compro ? ventasService.listar() : []), [compro])
  const venta = data?.find((v) => v.citaId === cita.id)

  if (!compro) return <p className={aviso}>El paciente no compró.</p>
  if (!venta) return <p className={aviso}>{loading ? 'Cargando venta…' : 'Esta venta no tiene detalle: es anterior al registro de ventas.'}</p>
  return (
    <Seccion titulo="Venta" icon={ShoppingBagIcon} detalle={`${formatFecha(venta.fecha)} · ${venta.metodoPago}`}>
      <dl className="divide-y rounded-lg border text-sm">
        {venta.items.map((i) => (
          <div key={i.productoId} className="flex justify-between gap-4 px-3 py-2">
            <dt>
              {i.cantidad} × {i.descripcion} <span className="text-muted-foreground">({i.codigo})</span>
            </dt>
            <dd className="tabular-nums">{formatMoneda(i.cantidad * i.precioUnitario)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 bg-muted/40 px-3 py-2 font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatMoneda(venta.total)}</dd>
        </div>
      </dl>
    </Seccion>
  )
}
