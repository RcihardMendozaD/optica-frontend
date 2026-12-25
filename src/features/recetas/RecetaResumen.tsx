import { RefraccionTable } from '@/components/shared/RefraccionTable'
import { orDash } from '@/lib/format'
import type { Receta } from '@/types'

/** Receta en solo lectura (historial, óptica, listado de recetas). */
export function RecetaResumen({ receta, className }: { receta: Pick<Receta, 'od' | 'oi' | 'distanciaPupilar' | 'intermedia' | 'cerca'>; className?: string }) {
  return (
    <RefraccionTable
      className={className}
      renderOjo={(ojo, campo) => <span className="tabular-nums">{orDash(receta[ojo][campo])}</span>}
      renderDp={() => <span className="tabular-nums">{orDash(receta.distanciaPupilar)}</span>}
      renderIntermedia={() => orDash(receta.intermedia)}
      renderCerca={() => orDash(receta.cerca)}
    />
  )
}
