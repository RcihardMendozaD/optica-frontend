import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type CampoOjo = 'esfera' | 'cilindro' | 'eje' | 'adicion' | 'agudezaVisual'
export const CAMPOS_OJO: { key: CampoOjo; label: string; placeholder: string }[] = [
  { key: 'esfera', label: 'Esfera', placeholder: '-2.00' },
  { key: 'cilindro', label: 'Cilindro', placeholder: '-0.75' },
  { key: 'eje', label: 'Eje', placeholder: '180°' },
  { key: 'adicion', label: 'Adición', placeholder: '+2.00' },
  { key: 'agudezaVisual', label: 'AV · Snellen', placeholder: '20/20' },
]

interface RefraccionTableProps {
  /** Contenido de cada celda del ojo/campo (input editable o texto) */
  renderOjo: (ojo: 'od' | 'oi', campo: CampoOjo) => ReactNode
  renderDp: () => ReactNode
  renderIntermedia: () => ReactNode
  renderCerca: () => ReactNode
  className?: string
}

const th = 'border-b px-2 py-2.5 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase'
const label = 'bg-muted/40 px-2 py-2 text-center text-sm font-semibold'

/**
 * Tabla de refracción subjetiva con la misma distribución de la Ficha
 * Refractiva LUMED: Lejos (OD/OI) + DIP, Intermedia y Cerca.
 */
export function RefraccionTable({ renderOjo, renderDp, renderIntermedia, renderCerca, className }: RefraccionTableProps) {
  return (
    <div className={cn('overflow-x-auto rounded-lg border', className)}>
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th colSpan={2} className={cn(th, 'border-r')}>Distancia</th>
            {CAMPOS_OJO.map((c) => (
              <th key={c.key} className={cn(th, 'border-r')}>{c.label}</th>
            ))}
            <th className={th}>DIP · mm</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {(['od', 'oi'] as const).map((ojo, i) => (
            <tr key={ojo}>
              {i === 0 && (
                <td rowSpan={2} className={cn(label, 'w-20 border-r')}>Lejos</td>
              )}
              <td className={cn(label, 'w-14 border-r', ojo === 'od' ? 'text-primary' : 'text-muted-foreground')}>{ojo.toUpperCase()}</td>
              {CAMPOS_OJO.map((c) => (
                <td key={c.key} className="border-r p-1.5 text-center">{renderOjo(ojo, c.key)}</td>
              ))}
              {i === 0 && (
                <td rowSpan={2} className="bg-muted/20 p-1.5 text-center align-middle font-semibold">{renderDp()}</td>
              )}
            </tr>
          ))}
          <tr>
            <td colSpan={2} className={cn(label, 'border-r')}>Intermedia</td>
            <td colSpan={6} className="p-1.5 text-center">{renderIntermedia()}</td>
          </tr>
          <tr>
            <td colSpan={2} className={cn(label, 'border-r')}>Cerca</td>
            <td colSpan={6} className="p-1.5 text-center">{renderCerca()}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
