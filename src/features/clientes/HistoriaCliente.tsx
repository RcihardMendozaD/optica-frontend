import { CalendarClockIcon, HistoryIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { Seccion } from '@/components/shared/Seccion'
import { EstadoCitaBadge, ResultadoOpticaBadge } from '@/components/shared/StatusBadge'
import { Skeleton } from '@/components/ui/skeleton'
import { esModificable } from '@/features/citas/horario'
import { type CitaMedida, EvolucionMedidas } from '@/features/clientes/EvolucionMedidas'
import { indicacion } from '@/features/medicamentos/medicamento-utils'
import { RecetaResumen } from '@/features/recetas/RecetaResumen'
import { useQuery } from '@/hooks/use-query'
import { formatFecha, orDash } from '@/lib/format'
import { cn } from '@/lib/utils'
import { citasService } from '@/services/citas.service'
import type { CitaDetalle, Lensometria } from '@/types'

/** Citas agendadas en las que el paciente todavía no ha sido atendido */
const esProxima = (c: CitaDetalle) => esModificable(c) && !c.receta

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-muted-foreground">{titulo}</p>
      {children}
    </div>
  )
}

function LunasActuales({ l }: { l: Lensometria }) {
  const ojo = (o: 'od' | 'oi') => `${orDash(l[o].esfera)} / ${orDash(l[o].cilindro)} / ${orDash(l[o].eje)}`
  const datos: [string, string | undefined][] = [
    ['Tipo', l.tipoLente],
    ['OD (esf / cil / eje)', ojo('od')],
    ['OI (esf / cil / eje)', ojo('oi')],
    ['Intermedia', l.intermedia],
    ['Cerca', l.cerca],
    ['Observación', l.observacion],
  ]
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
      {datos.map(
        ([nombre, valor]) =>
          valor && (
            <div key={nombre}>
              <dt className="text-xs text-muted-foreground">{nombre}</dt>
              <dd className="tabular-nums">{valor}</dd>
            </div>
          ),
      )}
    </dl>
  )
}

const usaLentes = (l?: Lensometria): l is Lensometria =>
  !!l && [l.tipoLente, l.intermedia, l.cerca, l.observacion, ...Object.values(l.od), ...Object.values(l.oi)].some((v) => v && v !== '—')

function Visita({ cita }: { cita: CitaDetalle }) {
  const { receta, lensometria, medicamentos } = cita
  const cancelada = cita.estado === 'cancelada'
  return (
    <li className="group grid grid-cols-[1rem_minmax(0,1fr)] gap-x-3 sm:grid-cols-[5.5rem_1rem_minmax(0,1fr)]">
      <div className="hidden pt-4 text-right text-sm tabular-nums sm:block">
        <div className="font-semibold">{formatFecha(cita.fecha)}</div>
        <div className="text-muted-foreground">{cita.hora}</div>
      </div>
      <div aria-hidden="true" className="relative flex justify-center">
        <span className="absolute inset-y-0 w-px bg-border group-first:top-6 group-last:bottom-auto group-last:h-6 group-only:hidden" />
        <span className={cn('relative mt-5 size-2.5 rounded-full ring-4 ring-background', receta ? 'bg-primary' : 'bg-muted-foreground/40')} />
      </div>
      <article className={cn('my-1.5 space-y-4 rounded-xl border bg-card p-4', cancelada && 'opacity-70')}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs text-muted-foreground tabular-nums sm:hidden">
              {formatFecha(cita.fecha)} · {cita.hora}
            </p>
            <h4 className="font-medium">{cita.motivo}</h4>
          </div>
          <div className="flex items-center gap-2">
            <EstadoCitaBadge estado={cita.estado} />
            <ResultadoOpticaBadge resultado={cita.resultadoOptica} />
          </div>
        </div>

        {receta ? (
          <Bloque titulo={`Refracción subjetiva · ${receta.optometrista}${receta.borrador ? ' · Borrador' : ''}`}>
            <RecetaResumen receta={receta} />
          </Bloque>
        ) : (
          !cancelada && <p className="text-sm text-muted-foreground">Sin medida registrada en esta visita.</p>
        )}
        {usaLentes(lensometria) && (
          <Bloque titulo="Lentes que usaba (lensometría)">
            <LunasActuales l={lensometria} />
          </Bloque>
        )}
        {!!medicamentos?.length && (
          <Bloque titulo="Medicamentos recetados">
            <ul className="space-y-0.5 text-sm">
              {medicamentos.map((m) => (
                <li key={m.productoId}>
                  {m.nombre}
                  <span className="text-muted-foreground"> · {indicacion(m)}</span>
                </li>
              ))}
            </ul>
          </Bloque>
        )}
      </article>
    </li>
  )
}

/** Todo lo registrado de un paciente: próximas citas, evolución de su medida y cada visita. */
export function HistoriaCliente({ clienteId }: { clienteId: string }) {
  const { data, loading } = useQuery(() => citasService.historial(clienteId), [clienteId])

  if (!data) {
    return loading ? <Skeleton className="h-64 w-full" /> : <p className="text-sm text-muted-foreground">No se pudo cargar la historia.</p>
  }

  const proximas = data.filter(esProxima).reverse()
  const visitas = data.filter((c) => !esProxima(c))
  const medidas = visitas.filter((c): c is CitaMedida => !!c.receta)

  return (
    <div className="space-y-8">
      {proximas.length > 0 && (
        <Seccion titulo="Próximas citas">
          <ul className="flex flex-wrap gap-3">
            {proximas.map((c) => (
              <li key={c.id} className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 text-sm">
                <CalendarClockIcon className="size-4 text-primary" />
                <div>
                  <p className="font-medium tabular-nums">
                    {formatFecha(c.fecha)} · {c.hora}
                  </p>
                  <p className="text-xs text-muted-foreground">{c.motivo}</p>
                </div>
              </li>
            ))}
          </ul>
        </Seccion>
      )}

      {medidas.length > 0 && (
        <Seccion
          titulo="Evolución de la medida"
          detalle={medidas.length > 1 ? 'Lo resaltado cambió respecto a la visita anterior.' : 'Primera medida registrada. Los cambios se marcarán desde la siguiente.'}
        >
          <EvolucionMedidas citas={medidas} />
        </Seccion>
      )}

      <Seccion titulo="Visitas">
        {visitas.length ? (
          <ol aria-label="Visitas del paciente">
            {visitas.map((c) => (
              <Visita key={c.id} cita={c} />
            ))}
          </ol>
        ) : (
          <EmptyState icon={HistoryIcon} title="Sin visitas" description="Sus visitas aparecerán aquí a medida que se atienda." className="rounded-xl border py-10" />
        )}
      </Seccion>
    </div>
  )
}
