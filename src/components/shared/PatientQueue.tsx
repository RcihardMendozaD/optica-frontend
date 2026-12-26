import { InboxIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { PacienteInfo } from '@/components/shared/PacienteInfo'
import { Skeleton } from '@/components/ui/skeleton'
import { formatFecha, hoy } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { CitaDetalle } from '@/types'

interface PatientQueueProps {
  items: CitaDetalle[]
  selectedId?: string | null
  onSelect: (cita: CitaDetalle) => void
  loading?: boolean
  emptyText?: string
  aside?: (cita: CitaDetalle) => ReactNode
}

/** Hora y motivo; con la fecha si la cita no es de hoy */
const detalle = (c: CitaDetalle) => `${c.fecha === hoy() ? '' : `${formatFecha(c.fecha)} `}${c.hora} · ${c.motivo}`

/** Lista de pacientes en espera de un módulo (cola de atención). */
export function PatientQueue({ items, selectedId, onSelect, loading, emptyText = 'No hay pacientes en esta vista.', aside }: PatientQueueProps) {
  if (loading && !items.length) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    )
  }

  if (!items.length) return <EmptyState icon={InboxIcon} title={emptyText} className="py-10" />

  return (
    <ul className="space-y-2" role="listbox" aria-label="Cola de pacientes">
      {items.map((cita) => {
        const activo = cita.id === selectedId
        return (
          <li key={cita.id}>
            <button
              type="button"
              role="option"
              aria-selected={activo}
              onClick={() => onSelect(cita)}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors',
                activo ? 'border-primary/40 bg-accent' : 'border-transparent hover:border-border hover:bg-muted/60',
              )}
            >
              <PacienteInfo cliente={cita.cliente} activo={activo} detalle={detalle(cita)} className="flex-1" />
              {aside?.(cita)}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
