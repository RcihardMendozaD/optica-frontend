import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SeccionProps {
  titulo: string
  icon?: LucideIcon
  detalle?: string
  /** Contenido a la derecha del título */
  aside?: ReactNode
  className?: string
  children: ReactNode
}

/** Apartado con título dentro de una ficha o página. */
export function Seccion({ titulo, icon: Icon, detalle, aside, className, children }: SeccionProps) {
  return (
    <section className={cn('space-y-3', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div>
          <h3 className="flex items-center gap-2 text-base font-medium">
            {Icon && <Icon className="size-4 text-primary" />} {titulo}
          </h3>
          {detalle && <p className="text-sm text-muted-foreground">{detalle}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}
