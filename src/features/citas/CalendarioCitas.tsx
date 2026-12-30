import { CalendarCheckIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { EmptyState } from '@/components/shared/EmptyState'
import { PacienteInfo } from '@/components/shared/PacienteInfo'
import { EstadoCitaBadge, ResultadoOpticaBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatFechaLarga, hoy, nombreCompleto, parseIsoDate, toIsoDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { CitaDetalle, EstadoCita } from '@/types'

const POR_ATENDER = { nombre: 'Por atender', punto: 'bg-primary', ficha: 'bg-primary/10 hover:bg-primary/20' }
const OFTALMOLOGIA = { nombre: 'En Oftalmología', punto: 'bg-warning', ficha: 'bg-warning/15 hover:bg-warning/25' }
const OPTICA = { nombre: 'En Óptica', punto: 'bg-chart-2', ficha: 'bg-chart-2/15 hover:bg-chart-2/25' }
const ATENDIDA = { nombre: 'Atendida', punto: 'bg-success', ficha: 'bg-success/10 hover:bg-success/20' }
const CANCELADA = { nombre: 'Cancelada', punto: 'bg-destructive', ficha: 'text-muted-foreground line-through hover:bg-muted' }
const LEYENDA = [POR_ATENDER, OFTALMOLOGIA, OPTICA, ATENDIDA, CANCELADA]

const COLOR: Record<EstadoCita, typeof POR_ATENDER> = {
  optometria: POR_ATENDER,
  oftalmologia: OFTALMOLOGIA,
  optica: OPTICA,
  control: ATENDIDA,
  alta: ATENDIDA,
  finalizado: ATENDIDA,
  cancelada: CANCELADA,
}

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MAX_POR_DIA = 3
const formatoMes = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric' })
const textoCantidad = (n: number) => (n === 1 ? '1 cita' : `${n} citas`)
const activas = (citas: CitaDetalle[]) => citas.filter((c) => c.estado !== 'cancelada').length

/** Semanas completas (lunes a domingo) que cubren el mes de `dia`. */
function diasDelMes(dia: string): string[] {
  const d = parseIsoDate(dia)
  const [anio, mes] = [d.getFullYear(), d.getMonth()]
  const antes = (new Date(anio, mes, 1).getDay() + 6) % 7
  const total = Math.ceil((antes + new Date(anio, mes + 1, 0).getDate()) / 7) * 7
  return Array.from({ length: total }, (_, i) => toIsoDate(new Date(anio, mes, i + 1 - antes)))
}

interface Props {
  citas: CitaDetalle[]
  /** Día elegido (yyyy-MM-dd); el mes visible es el suyo */
  dia: string
  onDia: (dia: string) => void
  onVer: (cita: CitaDetalle) => void
}

/** Calendario mensual de citas con el detalle del día elegido. */
export function CalendarioCitas({ citas, dia, onDia, onVer }: Props) {
  const porDia = new Map<string, CitaDetalle[]>()
  for (const c of citas.toSorted((a, b) => a.hora.localeCompare(b.hora))) porDia.set(c.fecha, [...(porDia.get(c.fecha) ?? []), c])
  const delDia = porDia.get(dia) ?? []
  const mes = dia.slice(0, 7)

  const cambiarMes = (delta: number) => {
    const d = parseIsoDate(dia)
    const primero = toIsoDate(new Date(d.getFullYear(), d.getMonth() + delta, 1))
    onDia(primero.slice(0, 7) === hoy().slice(0, 7) ? hoy() : primero)
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem] 2xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg first-letter:uppercase" aria-live="polite">
            {formatoMes.format(parseIsoDate(dia))}
          </CardTitle>
          <CardAction className="flex gap-1">
            <Button variant="outline" size="sm" onClick={() => onDia(hoy())}>
              Hoy
            </Button>
            <Button variant="outline" size="icon-sm" aria-label="Mes anterior" onClick={() => cambiarMes(-1)}>
              <ChevronLeftIcon />
            </Button>
            <Button variant="outline" size="icon-sm" aria-label="Mes siguiente" onClick={() => cambiarMes(1)}>
              <ChevronRightIcon />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="overflow-hidden rounded-lg border">
            <div aria-hidden="true" className="grid grid-cols-7 border-b bg-muted/50 text-center text-xs font-medium text-muted-foreground">
              {DIAS.map((d) => (
                <div key={d} className="py-2">
                  {d}
                </div>
              ))}
            </div>
            <ol aria-label="Días del mes" className="-mr-px -mb-px grid grid-cols-7">
              {diasDelMes(dia).map((d) => {
                const suyas = porDia.get(d) ?? []
                return (
                  // El clic en cualquier parte de la celda elige el día; con teclado, su número
                  <li
                    key={d}
                    onClick={() => onDia(d)}
                    className={cn(
                      'min-h-16 min-w-0 cursor-pointer space-y-1 border-r border-b p-1 transition-colors sm:min-h-28',
                      d.slice(0, 7) !== mes && 'bg-muted/30 text-muted-foreground',
                      d === dia ? 'bg-accent' : 'hover:bg-muted/50',
                    )}
                  >
                    <button
                      type="button"
                      aria-label={`${formatFechaLarga(d)}: ${textoCantidad(activas(suyas))}`}
                      aria-pressed={d === dia}
                      aria-current={d === hoy() ? 'date' : undefined}
                      className={cn(
                        'flex size-6 items-center justify-center rounded-full text-xs font-medium tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                        d === hoy() && 'bg-primary text-primary-foreground',
                      )}
                    >
                      {Number(d.slice(8))}
                    </button>
                    {/* En el celular solo hay espacio para puntos; el detalle sale debajo */}
                    <div aria-hidden="true" className="flex flex-wrap gap-0.5 px-1 sm:hidden">
                      {suyas.slice(0, 6).map((c) => (
                        <span key={c.id} className={cn('size-1.5 rounded-full', COLOR[c.estado].punto)} />
                      ))}
                    </div>
                    <div className="hidden space-y-1 sm:block">
                      {suyas.slice(0, suyas.length > MAX_POR_DIA ? MAX_POR_DIA - 1 : MAX_POR_DIA).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          title={`${c.hora} · ${nombreCompleto(c.cliente)} · ${c.motivo}`}
                          aria-label={`${c.hora}, ${nombreCompleto(c.cliente)}, ${COLOR[c.estado].nombre}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            onVer(c)
                          }}
                          className={cn(
                            'flex w-full items-center gap-1 rounded px-1 py-0.5 text-left text-[11px] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                            COLOR[c.estado].ficha,
                          )}
                        >
                          <span className={cn('size-1.5 shrink-0 rounded-full', COLOR[c.estado].punto)} />
                          <span className="font-medium tabular-nums">{c.hora}</span>
                          <span className="truncate">{c.cliente.nombres}</span>
                        </button>
                      ))}
                      {suyas.length > MAX_POR_DIA && <p className="px-1 text-[11px] font-medium text-primary">+{suyas.length - MAX_POR_DIA + 1} más</p>}
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
          <ul aria-label="Colores" className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {LEYENDA.map((l) => (
              <li key={l.nombre} className="flex items-center gap-1.5">
                <span className={cn('size-2 rounded-full', l.punto)} /> {l.nombre}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="first-letter:uppercase">{formatFechaLarga(dia)}</CardTitle>
          <CardAction>
            <Badge variant="secondary">{textoCantidad(activas(delDia))}</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          {delDia.length ? (
            <ol aria-label="Citas del día" className="space-y-2">
              {delDia.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => onVer(c)}
                    className={cn(
                      'w-full space-y-2 rounded-xl border p-3 text-left transition-colors outline-none hover:border-primary/40 hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50',
                      c.estado === 'cancelada' && 'opacity-60',
                    )}
                  >
                    <PacienteInfo cliente={c.cliente} detalle={`${c.hora} · ${c.motivo}`} />
                    <span className="flex flex-wrap gap-1">
                      <EstadoCitaBadge estado={c.estado} />
                      <ResultadoOpticaBadge resultado={c.resultadoOptica} />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState icon={CalendarCheckIcon} title="Sin citas este día" description="Elige otro día del calendario o genera una cita." className="py-8" />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
