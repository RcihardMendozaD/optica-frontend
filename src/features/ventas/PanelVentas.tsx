import { CircleCheckIcon, CircleXIcon, ClockIcon, type LucideIcon } from 'lucide-react'
import { type ReactNode, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { GraficoVentas } from '@/features/ventas/GraficoVentas'
import { nombrePaciente, type Periodo, PERIODOS, resumirVentas, tiempoEsperando } from '@/features/ventas/resumen'
import { formatFecha, formatMoneda, hoy } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { CitaDetalle, Venta } from '@/types'

const TITULO: Record<Periodo, string> = { hoy: 'Ventas de hoy', dias7: 'Últimos 7 días', dias30: 'Últimos 30 días', anio: `Año ${hoy().slice(0, 4)}` }
const ANTERIOR: Record<Periodo, string> = { hoy: 'ayer', dias7: 'los 7 días anteriores', dias30: 'los 30 días anteriores', anio: 'el año pasado a esta fecha' }

function Dato({ titulo, valor, nota }: { titulo: string; valor: string; nota: string }) {
  return (
    <Card className="gap-1">
      <CardHeader>
        <CardDescription>{titulo}</CardDescription>
        <CardTitle className="text-2xl tabular-nums">{valor}</CardTitle>
        <p className="text-xs text-muted-foreground">{nota}</p>
      </CardHeader>
    </Card>
  )
}

function Tarjeta({ titulo, ayuda, aside, className, children }: { titulo: string; ayuda?: string; aside?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <Card role="region" aria-label={titulo} className={className}>
      <CardHeader>
        <CardTitle>
          <h3>{titulo}</h3>
        </CardTitle>
        {ayuda && <CardDescription>{ayuda}</CardDescription>}
        {aside && <CardAction>{aside}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

const Vacio = ({ children }: { children: ReactNode }) => <p className="py-6 text-center text-muted-foreground">{children}</p>

/** Barras horizontales: el largo compara, el número a la derecha da el valor. */
function Barras({ filas, formato }: { filas: { nombre: string; detalle?: string; valor: number }[]; formato: (n: number) => string }) {
  const max = Math.max(...filas.map((f) => f.valor))
  return (
    <ul className="space-y-4">
      {filas.map((f) => (
        <li key={`${f.nombre}${f.detalle}`} className="space-y-1.5">
          <div className="flex justify-between gap-4">
            <span className="min-w-0 truncate">
              {f.nombre} {f.detalle && <span className="text-xs text-muted-foreground">{f.detalle}</span>}
            </span>
            <span className="shrink-0 font-medium tabular-nums">{formato(f.valor)}</span>
          </div>
          <div className="h-2 rounded-r bg-primary" style={{ width: `${Math.max((f.valor / max) * 100, 1)}%` }} />
        </li>
      ))}
    </ul>
  )
}

interface Grupo {
  nombre: string
  cantidad: number
  icon: LucideIcon
  barra: string
  texto: string
}

/** De los pacientes que llegaron a Óptica: cuántos compraron, cuántos no y cuántos siguen esperando. */
function Pacientes({ grupos }: { grupos: Grupo[] }) {
  const total = grupos.reduce((acc, g) => acc + g.cantidad, 0)
  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-3 gap-3">
        {grupos.map(({ nombre, cantidad, icon: Icon, texto }) => (
          <div key={nombre} className="flex flex-col-reverse justify-end gap-1">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <Icon className={cn('size-4 shrink-0', texto)} /> {nombre}
            </dt>
            <dd className="text-3xl font-semibold tabular-nums">{cantidad}</dd>
          </div>
        ))}
      </dl>
      {total > 0 && (
        <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded">
          {grupos.map((g) => g.cantidad > 0 && <div key={g.nombre} className={g.barra} style={{ flexGrow: g.cantidad }} />)}
        </div>
      )}
    </div>
  )
}

/** Resumen de las ventas y de los pacientes que pasaron por Óptica. */
export function PanelVentas({ ventas, citas }: { ventas?: Venta[]; citas?: CitaDetalle[] }) {
  const [periodo, setPeriodo] = useState<Periodo>('dias30')
  const r = useMemo(() => ventas && citas && resumirVentas(ventas, citas, periodo), [ventas, citas, periodo])
  if (!r) return <Skeleton className="h-96 w-full" />

  const cerrados = r.compraron + r.noCompraron
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{TITULO[periodo]}</h2>
        <Tabs value={periodo} onValueChange={(v) => setPeriodo(v as Periodo)}>
          <TabsList aria-label="Periodo">
            {Object.entries(PERIODOS).map(([valor, nombre]) => (
              <TabsTrigger key={valor} value={valor}>
                {nombre}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Dato titulo="Vendido" valor={formatMoneda(r.total)} nota={`${formatMoneda(r.totalAnterior)} ${ANTERIOR[periodo]}`} />
        <Dato titulo="Ventas" valor={String(r.ventas)} nota={r.directas ? `${r.directas} sin cita` : 'Todas desde Óptica'} />
        <Dato titulo="Venta promedio" valor={formatMoneda(r.ticket)} nota="Por cada venta" />
        <Dato
          titulo="Pacientes que compran"
          valor={cerrados ? `${Math.round((r.compraron / cerrados) * 100)} %` : '—'}
          nota={cerrados ? `${r.compraron} de ${cerrados} atendidos en Óptica` : 'Sin atenciones cerradas'}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Tarjeta titulo="Pacientes en Óptica" ayuda="Quiénes compraron, quiénes no y quiénes siguen en espera ahora.">
          <Pacientes
            grupos={[
              { nombre: 'Compraron', cantidad: r.compraron, icon: CircleCheckIcon, barra: 'bg-success', texto: 'text-success' },
              { nombre: 'No compraron', cantidad: r.noCompraron, icon: CircleXIcon, barra: 'bg-destructive', texto: 'text-destructive' },
              { nombre: 'En espera', cantidad: r.enEspera.length, icon: ClockIcon, barra: 'bg-warning', texto: 'text-warning' },
            ]}
          />
        </Tarjeta>
        <Tarjeta titulo="En espera" ayuda="Llegaron a Óptica y su atención sigue abierta.">
          {r.enEspera.length ? (
            <ul className="max-h-48 divide-y overflow-y-auto">
              {r.enEspera.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-4 py-2 first:pt-0">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{nombrePaciente(c)}</p>
                    <p className="text-xs text-muted-foreground">
                      {tiempoEsperando(c.fecha)} · cita del {formatFecha(c.fecha)}
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link to={`/optica?cita=${c.id}`}>Atender</Link>
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <Vacio>No hay pacientes esperando.</Vacio>
          )}
        </Tarjeta>
        <Tarjeta
          titulo={periodo === 'anio' ? 'Ventas por mes' : 'Ventas por día'}
          ayuda={periodo === 'hoy' ? 'En soles, últimos 7 días.' : 'En soles, después de notas de crédito.'}
          className="lg:col-span-2"
        >
          <GraficoVentas serie={r.serie} />
        </Tarjeta>
        <Tarjeta titulo="Productos más vendidos" ayuda="Por unidades.">
          {r.productos.length ? (
            <Barras filas={r.productos.map((p) => ({ nombre: p.nombre, detalle: p.codigo, valor: p.unidades }))} formato={(n) => `${n} u.`} />
          ) : (
            <Vacio>Sin ventas en este periodo.</Vacio>
          )}
        </Tarjeta>
        <Tarjeta titulo="Cómo pagan" ayuda="Importe por método de pago.">
          {r.pagos.length ? <Barras filas={r.pagos} formato={formatMoneda} /> : <Vacio>Sin ventas en este periodo.</Vacio>}
        </Tarjeta>
      </div>
    </div>
  )
}
