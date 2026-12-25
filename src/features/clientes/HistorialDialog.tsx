import { HistoryIcon } from 'lucide-react'
import { EmptyState } from '@/components/shared/EmptyState'
import { EstadoCitaBadge, ResultadoOpticaBadge } from '@/components/shared/StatusBadge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { RecetaResumen } from '@/features/recetas/RecetaResumen'
import { useQuery } from '@/hooks/use-query'
import { formatFecha, nombreCompleto, orDash } from '@/lib/format'
import { citasService } from '@/services/citas.service'
import type { Cliente } from '@/types'

interface HistorialDialogProps {
  cliente: Cliente | null
  onOpenChange: (open: boolean) => void
}

/** Atenciones y refracciones pasadas de un paciente. */
export function HistorialDialog({ cliente, onOpenChange }: HistorialDialogProps) {
  const { data: historial, loading } = useQuery(
    () => (cliente ? citasService.historial(cliente.id) : Promise.resolve([])),
    [cliente?.id],
  )

  return (
    <Dialog open={!!cliente} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-3xl">
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle>Historial · {cliente && nombreCompleto(cliente)}</DialogTitle>
          <DialogDescription>
            {cliente && `Doc.: ${cliente.documento} · Tel.: ${cliente.telefono} · HC: ${cliente.numeroHistoria}`}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="min-h-0 flex-1">
          <div className="space-y-4 p-6">
            {loading && !historial?.length ? (
              <Skeleton className="h-40 w-full" />
            ) : !historial?.length ? (
              <EmptyState
                icon={HistoryIcon}
                title="Sin atenciones previas"
                description="Este paciente aún no tiene atenciones ni refracciones pasadas registradas."
              />
            ) : (
              historial.map((h, idx) => (
                <article key={h.id} className="space-y-3 rounded-lg border bg-muted/20 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold text-primary">Atención #{historial.length - idx}</span>
                      <span className="font-medium">{formatFecha(h.fecha)}</span>
                      <span className="text-muted-foreground">· {h.motivo}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <EstadoCitaBadge estado={h.estado} />
                      <ResultadoOpticaBadge resultado={h.resultadoOptica} />
                    </div>
                  </div>

                  {h.receta ? (
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-muted-foreground">
                        Refracción subjetiva · {h.receta.optometrista}
                      </p>
                      <RecetaResumen receta={h.receta} className="bg-card" />
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Sin refracción registrada.</p>
                  )}

                  {h.lensometria && (
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Lensometría:</span> OD ({orDash(h.lensometria.od.esfera)} /{' '}
                      {orDash(h.lensometria.od.cilindro)} / {orDash(h.lensometria.od.eje)}) · OI ({orDash(h.lensometria.oi.esfera)} /{' '}
                      {orDash(h.lensometria.oi.cilindro)} / {orDash(h.lensometria.oi.eje)})
                      {h.lensometria.observacion && ` — ${h.lensometria.observacion}`}
                    </p>
                  )}
                </article>
              ))
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
