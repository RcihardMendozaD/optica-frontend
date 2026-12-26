import { CalendarCheckIcon } from 'lucide-react'
import { EmptyState } from '@/components/shared/EmptyState'
import { PacienteInfo } from '@/components/shared/PacienteInfo'
import { EstadoCitaBadge, ResultadoOpticaBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { type AccionesCita, MenuCita } from '@/features/citas/MenuCita'
import { aMinutos, DURACION_MIN, minutosAhora } from '@/features/citas/horario'
import { hoy, parseIsoDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { CitaDetalle } from '@/types'

const fechaLarga = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })

interface Props extends AccionesCita {
  /** Todas las citas; undefined mientras se cargan */
  citas?: CitaDetalle[]
  loading: boolean
}

/** Citas de hoy en una línea de tiempo, en orden de hora. Las canceladas solo se ven en Citas. */
export function AgendaHoy({ citas, loading, ...acciones }: Props) {
  const deHoy = (citas ?? []).filter((c) => c.fecha === hoy() && c.estado !== 'cancelada').sort((a, b) => a.hora.localeCompare(b.hora))
  const ahora = minutosAhora()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Agenda de hoy</CardTitle>
        <CardDescription className="first-letter:uppercase">{fechaLarga.format(parseIsoDate(hoy()))}</CardDescription>
        {citas && (
          <CardAction>
            <Badge variant="secondary">{deHoy.length === 1 ? '1 cita' : `${deHoy.length} citas`}</Badge>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {loading && !citas ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : !citas ? (
          <p className="text-sm text-muted-foreground">No se pudo cargar la agenda.</p>
        ) : !deHoy.length ? (
          <EmptyState icon={CalendarCheckIcon} title="Sin citas para hoy" description="Las citas que generes para hoy aparecerán aquí." className="py-10" />
        ) : (
          <ol aria-label="Citas de hoy">
            {deHoy.map((c) => {
              const inicio = aMinutos(c.hora)
              const enCurso = inicio <= ahora && ahora < inicio + DURACION_MIN
              return (
                <li key={c.id} className="group grid grid-cols-[3rem_1rem_minmax(0,1fr)] gap-x-2 sm:gap-x-3">
                  <time className={cn('pt-5 text-right text-sm tabular-nums', enCurso ? 'font-semibold text-primary' : 'text-muted-foreground')}>{c.hora}</time>
                  <div aria-hidden="true" className="relative flex justify-center">
                    <span className="absolute inset-y-0 w-px bg-border group-first:top-6 group-last:bottom-auto group-last:h-6 group-only:hidden" />
                    <span className={cn('relative mt-6 size-2.5 rounded-full ring-4 ring-card', enCurso ? 'bg-primary' : 'bg-muted-foreground/40')} />
                  </div>
                  <div
                    className={cn(
                      'my-1.5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border p-3 transition-colors',
                      enCurso ? 'border-primary/40 bg-accent' : 'hover:bg-muted/50',
                    )}
                  >
                    <PacienteInfo
                      cliente={c.cliente}
                      detalle={`${c.motivo} · ${c.cliente.tipoDocumento} ${c.cliente.documento}`}
                      className="flex-1 basis-52"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      {enCurso && <Badge>Ahora</Badge>}
                      <EstadoCitaBadge estado={c.estado} />
                      <ResultadoOpticaBadge resultado={c.resultadoOptica} />
                      <MenuCita cita={c} {...acciones} />
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}
