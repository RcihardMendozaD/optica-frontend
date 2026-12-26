import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface Props {
  /** undefined mientras se carga la agenda */
  turnos?: string[]
  value: string
  onChange: (hora: string) => void
}

/** Turnos libres del día, agrupados en mañana y tarde. Los ocupados no se muestran. */
export function SelectorTurno({ turnos, value, onChange }: Props) {
  if (!turnos) return <Skeleton className="h-24 w-full" />
  if (!turnos.length) {
    return <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No quedan horas libres este día. Elige otra fecha.</p>
  }
  const grupos = [
    ['Mañana', turnos.filter((t) => t < '12:00')],
    ['Tarde', turnos.filter((t) => t >= '12:00')],
  ] as const

  return (
    <div className="space-y-3">
      {grupos.map(
        ([nombre, horas]) =>
          horas.length > 0 && (
            <div key={nombre} className="grid gap-2 sm:grid-cols-[5rem_minmax(0,1fr)]">
              <span className="text-xs text-muted-foreground sm:pt-2">{nombre}</span>
              <div className="flex flex-wrap gap-2">
                {horas.map((hora) => (
                  <label
                    key={hora}
                    className={cn(
                      'cursor-pointer rounded-md border px-3 py-1.5 text-sm tabular-nums transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                      hora === value ? 'border-primary bg-primary font-medium text-primary-foreground' : 'hover:border-primary/40 hover:bg-accent',
                    )}
                  >
                    <input type="radio" name="turno" value={hora} checked={hora === value} onChange={() => onChange(hora)} className="sr-only" />
                    {hora}
                  </label>
                ))}
              </div>
            </div>
          ),
      )}
    </div>
  )
}
