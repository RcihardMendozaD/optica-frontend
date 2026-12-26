import type { ReactNode } from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { iniciales, nombreCompleto } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Cliente } from '@/types'

interface PacienteInfoProps {
  cliente: Pick<Cliente, 'nombres' | 'apellidos' | 'documento'> & Partial<Pick<Cliente, 'tipoDocumento'>>
  /** Segunda línea; si no se indica, el documento */
  detalle?: ReactNode
  activo?: boolean
  className?: string
}

/** Iniciales, nombre y un dato del paciente: igual en tablas, colas y agenda. */
export function PacienteInfo({ cliente, detalle, activo, className }: PacienteInfoProps) {
  return (
    <div className={cn('flex min-w-0 items-center gap-3', className)}>
      <Avatar className="size-9">
        <AvatarFallback className={cn('text-xs font-semibold', activo && 'bg-primary text-primary-foreground')}>{iniciales(cliente)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{nombreCompleto(cliente)}</div>
        <div className="truncate text-xs text-muted-foreground">{detalle ?? `${cliente.tipoDocumento ?? 'Doc.'} ${cliente.documento}`}</div>
      </div>
    </div>
  )
}
