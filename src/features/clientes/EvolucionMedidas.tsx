import { Fragment } from 'react'
import { CAMPOS_OJO } from '@/components/shared/RefraccionTable'
import { Badge } from '@/components/ui/badge'
import { formatFecha, orDash } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { CitaDetalle, Receta } from '@/types'

export type CitaMedida = CitaDetalle & { receta: Receta }

const th = 'px-3 py-2.5 text-center text-xs font-medium text-muted-foreground'
const conValor = (v?: string) => !!v && v !== '—'

/** Valor de la visita; si es distinto al de la visita anterior, lo resalta y muestra cuál era. */
function Medida({ valor, anterior, rowSpan }: { valor?: string; anterior?: string; rowSpan?: number }) {
  const cambio = conValor(valor) && conValor(anterior) && valor !== anterior
  return (
    <td rowSpan={rowSpan} className={cn('px-3 py-2 text-center tabular-nums', cambio && 'bg-accent')}>
      <div className={cn(cambio && 'font-semibold text-accent-foreground')}>{orDash(valor)}</div>
      {cambio && <div className="text-xs whitespace-nowrap text-muted-foreground">antes {anterior}</div>}
    </td>
  )
}

/** Refracciones del paciente, la más reciente primero, comparadas cada una con la anterior. */
export function EvolucionMedidas({ citas }: { citas: CitaMedida[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <table className="w-full min-w-[680px] border-collapse text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className={cn(th, 'text-left')}>Visita</th>
            <th className={th}>Ojo</th>
            {CAMPOS_OJO.map((c) => (
              <th key={c.key} className={th}>{c.label}</th>
            ))}
            <th className={th}>DIP · mm</th>
            <th className={th}>Intermedia</th>
            <th className={th}>Cerca</th>
          </tr>
        </thead>
        <tbody>
          {citas.map(({ id, fecha, hora, receta }, i) => {
            const previa = citas[i + 1]?.receta
            return (
              <Fragment key={id}>
                {(['od', 'oi'] as const).map((ojo) => (
                  <tr key={ojo} className={cn(ojo === 'od' ? 'border-t' : 'border-t border-dashed')}>
                    {ojo === 'od' && (
                      <th scope="rowgroup" rowSpan={2} className="px-3 py-2 text-left font-normal whitespace-nowrap">
                        <div className="font-semibold tabular-nums">{formatFecha(fecha)}</div>
                        <div className="text-xs text-muted-foreground tabular-nums">{hora}</div>
                        <div className="mt-1 flex gap-1">
                          {i === 0 && <Badge>Más reciente</Badge>}
                          {receta.borrador && <Badge variant="outline">Borrador</Badge>}
                        </div>
                      </th>
                    )}
                    <th scope="row" className="px-3 py-2 text-center font-semibold">{ojo.toUpperCase()}</th>
                    {CAMPOS_OJO.map((c) => (
                      <Medida key={c.key} valor={receta[ojo][c.key]} anterior={previa?.[ojo][c.key]} />
                    ))}
                    {ojo === 'od' && (
                      <>
                        <Medida rowSpan={2} valor={receta.distanciaPupilar} anterior={previa?.distanciaPupilar} />
                        <Medida rowSpan={2} valor={receta.intermedia} anterior={previa?.intermedia} />
                        <Medida rowSpan={2} valor={receta.cerca} anterior={previa?.cerca} />
                      </>
                    )}
                  </tr>
                ))}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
