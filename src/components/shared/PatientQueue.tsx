import { InboxIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { iniciales, nombreCompleto } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { CitaDetalle } from '@/types'

interface PatientQueueProps {
  items: CitaDetalle[]
  selectedId?: string | null
  onSelect: (cita: CitaDetalle) => void
  loading?: boolean
  emptyText?: string
  /** Texto secundario de cada paciente (hora, motivo, origen…) */
  meta?: (cita: CitaDetalle) => ReactNode
  aside?: (cita: CitaDetalle) => ReactNode
}

/** Lista de pacientes en espera de un módulo (cola de atención). */
export function PatientQueue({ items, selectedId, onSelect, loading, emptyText = 'No hay pacientes en esta vista.', meta, aside }: PatientQueueProps) {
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
              <Avatar className="size-9">
                <AvatarFallback className={cn('text-xs font-semibold', activo && 'bg-primary text-primary-foreground')}>
                  {iniciales(cita.cliente)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{nombreCompleto(cita.cliente)}</div>
                <div className="truncate text-xs text-muted-foreground">{meta?.(cita) ?? `${cita.hora} · ${cita.motivo}`}</div>
              </div>
              {aside?.(cita)}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
