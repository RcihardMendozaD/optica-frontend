import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { Barra } from '@/features/ventas/resumen'
import { formatMoneda } from '@/lib/format'
import { cn } from '@/lib/utils'

/** 1450 → 1500: el siguiente número redondo */
function tope(max: number) {
  if (max <= 0) return 100
  const base = 10 ** Math.floor(Math.log10(max))
  return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((n) => n * base).find((n) => n >= max) ?? 10 * base
}

const eje = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1 })
const textoVentas = (n: number) => `${n} ${n === 1 ? 'venta' : 'ventas'}`

/** Columnas de lo vendido por día o por mes. */
export function GraficoVentas({ serie }: { serie: Barra[] }) {
  const maximo = tope(Math.max(...serie.map((b) => b.total)))
  const mayor = serie.reduce((a, b) => (b.total > a.total ? b : a), serie[0])
  // Con muchas columnas solo entran algunas etiquetas
  const cada = Math.ceil(serie.length / 10)

  return (
    <div className="flex gap-3 pt-5 text-xs text-muted-foreground">
      <div aria-hidden="true" className="flex h-48 flex-col justify-between text-right tabular-nums">
        {[maximo, maximo / 2, 0].map((n) => (
          <span key={n} className="-my-2 leading-4">
            {eje.format(n)}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-48">
          {[0, 50, 100].map((p) => (
            <div key={p} aria-hidden="true" className="absolute inset-x-0 border-t" style={{ top: `${p}%` }} />
          ))}
          <ul aria-label="Ventas por fecha" className="relative flex h-full">
            {serie.map((b, i) => (
              <Tooltip key={b.clave}>
                <TooltipTrigger asChild>
                  <li
                    tabIndex={0}
                    aria-label={`${b.titulo}: ${formatMoneda(b.total)}, ${textoVentas(b.ventas)}`}
                    className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end outline-none"
                  >
                    {b.total > 0 && (
                      <div
                        className="relative w-3/5 max-w-6 shrink-0 rounded-t bg-primary transition-opacity group-hover:opacity-80 group-focus-visible:ring-2 group-focus-visible:ring-ring"
                        style={{ height: `${(b.total / maximo) * 100}%` }}
                      >
                        {b === mayor && (
                          <span className={cn('absolute bottom-full mb-1 font-medium whitespace-nowrap text-foreground tabular-nums', i >= serie.length * 0.9 ? 'right-0' : 'left-1/2 -translate-x-1/2')}>
                            {formatMoneda(b.total)}
                          </span>
                        )}
                      </div>
                    )}
                  </li>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-medium first-letter:uppercase">{b.titulo}</p>
                  <p className="tabular-nums">
                    {formatMoneda(b.total)} · {textoVentas(b.ventas)}
                  </p>
                </TooltipContent>
              </Tooltip>
            ))}
          </ul>
        </div>
        <div aria-hidden="true" className="mt-2 flex">
          {serie.map((b, i) => (
            <span key={b.clave} className={cn('min-w-0 flex-1 text-center whitespace-nowrap', (serie.length - 1 - i) % cada !== 0 && 'invisible')}>
              {b.etiqueta}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
