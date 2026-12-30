import { CalendarClockIcon, CalendarXIcon, UserIcon } from 'lucide-react'
import { Link } from 'react-router'
import { EstadoCitaBadge, ResultadoOpticaBadge } from '@/components/shared/StatusBadge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { AccionCita } from '@/features/citas/DialogoCita'
import { esModificable } from '@/features/citas/horario'
import { HistoriaCliente } from '@/features/clientes/HistoriaCliente'
import { formatEdad, formatFechaLarga, iniciales, nombreCompleto, orDash } from '@/lib/format'
import type { CitaDetalle } from '@/types'

interface Props {
  cita?: CitaDetalle
  onClose: () => void
  onAccion: (accion: AccionCita) => void
}

/** Todo sobre una cita: el paciente, su historial y las acciones que permite `esModificable`. */
export function DetalleCita({ cita, onClose, onAccion }: Props) {
  return (
    <Dialog open={!!cita} onOpenChange={(o) => !o && onClose()}>
      {cita && <Contenido cita={cita} onAccion={onAccion} />}
    </Dialog>
  )
}

function Contenido({ cita, onAccion }: { cita: CitaDetalle; onAccion: Props['onAccion'] }) {
  const c = cita.cliente
  const datos: [string, string][] = [
    [c.tipoDocumento, c.documento],
    ['Historia clínica', c.numeroHistoria],
    ['Edad', formatEdad(c.edad)],
    ['Teléfono', orDash(c.telefono)],
    ['Correo', orDash(c.correo)],
    ['Ocupación', orDash(c.ocupacion)],
  ]
  return (
    <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-4xl">
      <DialogHeader className="flex-row items-center gap-4 border-b p-4 pr-12 text-left sm:px-6">
        <Avatar className="size-12">
          <AvatarFallback className="font-semibold">{iniciales(c)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 space-y-1">
          <DialogTitle className="text-lg">{nombreCompleto(c)}</DialogTitle>
          <DialogDescription className="first-letter:uppercase">
            {formatFechaLarga(cita.fecha)} de {cita.fecha.slice(0, 4)} · {cita.hora} · {cita.motivo}
          </DialogDescription>
          <div className="flex flex-wrap gap-1">
            <EstadoCitaBadge estado={cita.estado} />
            <ResultadoOpticaBadge resultado={cita.resultadoOptica} />
          </div>
        </div>
      </DialogHeader>
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 rounded-lg border bg-muted/40 p-4 sm:grid-cols-3">
          {datos.map(([nombre, valor]) => (
            <div key={nombre} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{nombre}</dt>
              <dd className="font-medium break-words">{valor}</dd>
            </div>
          ))}
        </dl>
        <HistoriaCliente clienteId={c.id} />
      </div>
      <div className="flex flex-col gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:flex-row sm:items-center sm:px-6">
        <Button asChild variant="ghost">
          <Link to={`/clientes/${c.id}`}>
            <UserIcon /> Ficha del cliente
          </Link>
        </Button>
        {esModificable(cita) ? (
          <div className="flex flex-col gap-2 sm:ml-auto sm:flex-row">
            <Button variant="destructive" onClick={() => onAccion({ tipo: 'cancelar', cita })}>
              <CalendarXIcon /> Cancelar cita
            </Button>
            <Button onClick={() => onAccion({ tipo: 'editar', cita })}>
              <CalendarClockIcon /> Editar cita
            </Button>
          </div>
        ) : (
          <p className="text-center text-xs text-muted-foreground sm:ml-auto">Esta cita ya no se puede editar ni cancelar.</p>
        )}
      </div>
    </DialogContent>
  )
}
