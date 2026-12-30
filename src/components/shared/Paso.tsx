import type { ReactNode } from 'react'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  numero: number
  titulo: string
  /** Una línea: qué se hace aquí */
  ayuda?: string
  aside?: ReactNode
  children: ReactNode
}

/** Tarjeta con número: un paso de una pantalla que se llena en orden. */
export function Paso({ numero, titulo, ayuda, aside, children }: Props) {
  return (
    <Card role="region" aria-label={titulo}>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{numero}</span>
          <span>
            <h3>{titulo}</h3>
            {ayuda && <span className="block text-sm font-normal text-muted-foreground">{ayuda}</span>}
          </span>
        </CardTitle>
        {aside && <CardAction>{aside}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
