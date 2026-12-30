import { CalendarClockIcon, CalendarXIcon, EllipsisVerticalIcon, HistoryIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { AccionCita } from '@/features/citas/DialogoCita'
import { esModificable } from '@/features/citas/horario'
import { nombreCompleto } from '@/lib/format'
import type { CitaDetalle, Cliente } from '@/types'

export interface AccionesCita {
  onHistorial: (cliente: Cliente) => void
  onAccion: (accion: AccionCita) => void
}

/** Acciones de una cita. Editar y cancelar solo aparecen si `esModificable`. */
export function MenuCita({ cita, onHistorial, onAccion }: AccionesCita & { cita: CitaDetalle }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Acciones de la cita de ${nombreCompleto(cita.cliente)}`}>
          <EllipsisVerticalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {esModificable(cita) && (
          <DropdownMenuItem onSelect={() => onAccion({ tipo: 'editar', cita })}>
            <CalendarClockIcon /> Editar cita
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={() => onHistorial(cita.cliente)}>
          <HistoryIcon /> Ver historial
        </DropdownMenuItem>
        {esModificable(cita) && (
          <DropdownMenuItem variant="destructive" onSelect={() => onAccion({ tipo: 'cancelar', cita })}>
            <CalendarXIcon /> Cancelar cita
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
