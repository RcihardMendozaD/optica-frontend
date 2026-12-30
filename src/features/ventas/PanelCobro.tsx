import { Loader2Icon, ReceiptTextIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { type UseFormReturn, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { METODOS_PAGO } from '@/features/ordenes/orden-schema'
import { CampoDescuento } from '@/features/ventas/CampoDescuento'
import type { ComprobanteValues } from '@/features/ventas/comprobante-schema'
import { ResumenImportes } from '@/features/ventas/ResumenImportes'
import type { Carrito } from '@/features/ventas/use-carrito'
import { formatMoneda } from '@/lib/format'
import { cn } from '@/lib/utils'

interface Props {
  carrito: Carrito
  comprobante: UseFormReturn<ComprobanteValues>
  enviando: boolean
  bloqueado?: boolean
  onVender: () => void
  /** Otras acciones, debajo del botón de vender */
  children?: ReactNode
}

/** Resumen de la venta, siempre a la vista: qué lleva, a nombre de quién, cómo paga y cuánto. */
export function PanelCobro({ carrito, comprobante, enviando, bloqueado, onVender, children }: Props) {
  const { items, importes, metodoPago, intentado } = carrito
  const [tipo, tipoDocumento, denominacion] = useWatch({ control: comprobante.control, name: ['tipo', 'tipoDocumento', 'denominacion'] })
  const nombreTipo = tipo === 'factura' ? 'Factura' : 'Boleta'
  const cliente = tipoDocumento === 'SIN_DOCUMENTO' ? 'Clientes varios' : denominacion.trim()
  const faltaPago = intentado && !metodoPago

  return (
    <Card className="xl:sticky xl:top-20 xl:max-h-[calc(100svh-6rem)] xl:overflow-y-auto">
      <CardHeader className="border-b">
        <CardTitle>Resumen de la venta</CardTitle>
        <p className="text-muted-foreground">
          {nombreTipo} a nombre de <span className="font-medium text-foreground">{cliente || '…'}</span>
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        {items.length ? (
          <ul aria-label="Resumen de productos" className="space-y-2">
            {items.map((i) => (
              <li key={i.productoId} className="flex justify-between gap-4">
                <span className="min-w-0">
                  <span className="font-medium tabular-nums">{i.cantidad} ×</span> {i.producto.nombre}
                  {i.total < i.cantidad * i.producto.precio && <span className="block text-xs text-muted-foreground">Antes {formatMoneda(i.cantidad * i.producto.precio)}</span>}
                </span>
                <span className="shrink-0 tabular-nums">{formatMoneda(i.total)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">Todavía no hay productos.</p>
        )}

        <div className="flex items-start justify-between gap-4 border-t pt-4">
          <span className="pt-1.5">Descuento al total</span>
          <CampoDescuento label="Descuento global" value={carrito.descuentoGlobal} onChange={carrito.setDescuentoGlobal} error={importes.errorGlobal} />
        </div>
        <ResumenImportes importes={importes} />

        <div className="space-y-2">
          <p id="metodo-pago" className="font-medium">
            ¿Cómo paga?
          </p>
          <div role="radiogroup" aria-labelledby="metodo-pago" className="grid grid-cols-2 gap-2">
            {METODOS_PAGO.map((m) => (
              <Button
                key={m}
                type="button"
                role="radio"
                aria-checked={metodoPago === m}
                variant="outline"
                className={cn(metodoPago === m && 'border-primary bg-accent text-primary hover:bg-accent', faltaPago && 'border-destructive')}
                onClick={() => carrito.setMetodoPago(m)}
              >
                {m}
              </Button>
            ))}
          </div>
          {faltaPago && <p className="text-xs text-destructive">Elige el método de pago</p>}
        </div>

        <div className="space-y-2">
          <Button type="button" size="lg" className="w-full" disabled={enviando || bloqueado} onClick={onVender}>
            {enviando ? <Loader2Icon className="animate-spin" /> : <ReceiptTextIcon />}
            {enviando ? 'Emitiendo…' : `Cobrar y emitir ${tipo}`}
          </Button>
          {children}
        </div>
      </CardContent>
    </Card>
  )
}
