import { FileTextIcon, ReceiptTextIcon, ShoppingBagIcon } from 'lucide-react'
import { useState } from 'react'
import { Seccion } from '@/components/shared/Seccion'
import { EstadoComprobanteBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { DetalleComprobante } from '@/features/ventas/DetalleComprobante'
import { DialogoEmitir } from '@/features/ventas/DialogoEmitir'
import { useQuery } from '@/hooks/use-query'
import { formatFecha, formatMoneda } from '@/lib/format'
import { citasService } from '@/services/citas.service'
import type { CitaDetalle } from '@/types'

const aviso = 'rounded-lg border border-dashed p-4 text-sm text-muted-foreground'

/** Lo que se llevó el paciente en una atención ya finalizada. */
export function ResumenVenta({ cita }: { cita: CitaDetalle }) {
  const compro = cita.resultadoOptica === 'COMPRO'
  const { data: venta, loading } = useQuery(async () => (compro ? citasService.venta(cita.id) : null), [cita.id, compro])
  const [ver, setVer] = useState<string | null>(null)
  const [emitir, setEmitir] = useState(false)

  if (!compro) return <p className={aviso}>El paciente no compró.</p>
  if (!venta) return <p className={aviso}>{loading ? 'Cargando venta…' : 'Esta venta no tiene detalle: es anterior al registro de ventas.'}</p>
  const c = venta.comprobante
  return (
    <Seccion titulo="Venta" icon={ShoppingBagIcon} detalle={`${formatFecha(venta.fecha)} · ${venta.metodoPago}${venta.estado === 'anulada' ? ' · Anulada' : ''}`}>
      <dl className="divide-y rounded-lg border text-sm">
        {venta.items.map((i) => (
          <div key={i.productoId} className="flex justify-between gap-4 px-3 py-2">
            <dt>
              {i.cantidad} × {i.descripcion} <span className="text-muted-foreground">({i.codigo})</span>
              {i.descuento > 0 && <span className="block text-xs text-muted-foreground">Descuento: {formatMoneda(i.descuento)}</span>}
            </dt>
            <dd className="tabular-nums">{formatMoneda(i.cantidad * i.precioUnitario - i.descuento)}</dd>
          </div>
        ))}
        {venta.descuentoGlobal > 0 && (
          <div className="flex justify-between gap-4 px-3 py-2">
            <dt>Descuento global</dt>
            <dd className="tabular-nums">{formatMoneda(-venta.descuentoGlobal)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4 bg-muted/40 px-3 py-2 font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatMoneda(venta.total)}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {c ? (
          <>
            <span className="font-medium">
              {c.tipo === 'factura' ? 'Factura' : 'Boleta'} {c.numero}
            </span>
            <EstadoComprobanteBadge estado={c.estado} />
            <div className="flex gap-2 sm:ml-auto">
              {c.enlacePdf && (
                <Button asChild size="sm">
                  <a href={c.enlacePdf} target="_blank" rel="noreferrer">
                    <FileTextIcon /> PDF
                  </a>
                </Button>
              )}
              <Button type="button" size="sm" variant="outline" onClick={() => setVer(c.id)}>
                <ReceiptTextIcon /> Ver comprobante
              </Button>
            </div>
          </>
        ) : (
          <span className="text-muted-foreground">Sin comprobante.</span>
        )}
        {venta.porFacturar && (
          <Button type="button" size="sm" className={c ? undefined : 'sm:ml-auto'} onClick={() => setEmitir(true)}>
            <ReceiptTextIcon /> Emitir comprobante
          </Button>
        )}
      </div>
      <DetalleComprobante
        id={ver}
        onVer={setVer}
        onEmitirOtro={() => {
          setVer(null)
          setEmitir(true)
        }}
      />
      <DialogoEmitir
        venta={emitir ? venta : null}
        onClose={() => setEmitir(false)}
        onEmitido={(id) => {
          setEmitir(false)
          setVer(id)
        }}
      />
    </Seccion>
  )
}
