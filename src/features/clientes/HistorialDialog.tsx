import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { HistoriaCliente } from '@/features/clientes/HistoriaCliente'
import { nombreCompleto } from '@/lib/format'
import type { Cliente } from '@/types'

interface HistorialDialogProps {
  cliente: Cliente | null
  onOpenChange: (open: boolean) => void
}

/** La historia del paciente sin salir de la pantalla en la que se está trabajando. */
export function HistorialDialog({ cliente, onOpenChange }: HistorialDialogProps) {
  return (
    <Dialog open={!!cliente} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-5xl">
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle>Historial · {cliente && nombreCompleto(cliente)}</DialogTitle>
          <DialogDescription>
            {cliente && `Doc.: ${cliente.documento} · Tel.: ${cliente.telefono} · HC: ${cliente.numeroHistoria}`}
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-6">{cliente && <HistoriaCliente clienteId={cliente.id} />}</div>
      </DialogContent>
    </Dialog>
  )
}
