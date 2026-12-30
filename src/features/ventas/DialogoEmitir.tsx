import { Loader2Icon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { avisarError, avisarResultado } from '@/features/ventas/avisos'
import { comprobanteInput, useComprobante } from '@/features/ventas/comprobante-schema'
import { DatosComprobante } from '@/features/ventas/DatosComprobante'
import { formatMoneda } from '@/lib/format'
import { ventasService } from '@/services/ventas.service'

export interface VentaPorEmitir {
  id: string
  total: number
}

interface Props {
  venta: VentaPorEmitir | null
  onClose: () => void
  onEmitido: (comprobanteId: string) => void
}

/** Emite la factura o boleta de una venta ya registrada que no tiene una vigente. */
export function DialogoEmitir({ venta, onClose, onEmitido }: Props) {
  return (
    <Dialog open={!!venta} onOpenChange={(o) => !o && onClose()}>
      {venta && <Formulario key={venta.id} venta={venta} onClose={onClose} onEmitido={onEmitido} />}
    </Dialog>
  )
}

function Formulario({ venta, onClose, onEmitido }: Props & { venta: VentaPorEmitir }) {
  const form = useComprobante(venta.total)
  const [enviando, setEnviando] = useState(false)

  const emitir = form.handleSubmit(async (v) => {
    setEnviando(true)
    try {
      const c = await ventasService.emitir(venta.id, comprobanteInput(v))
      avisarResultado(c)
      onEmitido(c.id)
    } catch (err) {
      avisarError(err, 'No se pudo emitir el comprobante.')
      setEnviando(false)
    }
  })

  return (
    <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>Emitir comprobante</DialogTitle>
        <DialogDescription>
          Venta VEN-{venta.id.padStart(4, '0')} por {formatMoneda(venta.total)}. No vuelve a descontar el stock.
        </DialogDescription>
      </DialogHeader>
      <DatosComprobante form={form} />
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Volver
        </Button>
        <Button onClick={emitir} disabled={enviando}>
          {enviando && <Loader2Icon className="animate-spin" />} Emitir
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
