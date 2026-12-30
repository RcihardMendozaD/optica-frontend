import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Descuento } from '@/features/ventas/importes'
import { cn } from '@/lib/utils'

interface Props {
  /** Nombre accesible del campo */
  label: string
  value: Descuento
  onChange: (d: Descuento) => void
  error?: string
  className?: string
}

/** Descuento en soles o en porcentaje: el botón cambia la unidad. */
export function CampoDescuento({ label, value, onChange, error, className }: Props) {
  const enSoles = value.tipo === 'monto'
  return (
    <div className={cn('w-32', className)}>
      <div className="flex">
        <Button
          type="button"
          variant="outline"
          className="w-11 shrink-0 rounded-r-none border-r-0 px-0"
          aria-label={`${label}: en ${enSoles ? 'soles' : 'porcentaje'}. Cambiar a ${enSoles ? 'porcentaje' : 'soles'}`}
          title={`Cambiar a ${enSoles ? 'porcentaje' : 'soles'}`}
          onClick={() => onChange({ ...value, tipo: enSoles ? 'porcentaje' : 'monto' })}
        >
          {enSoles ? 'S/' : '%'}
        </Button>
        <Input
          value={value.valor}
          onChange={(e) => onChange({ ...value, valor: e.target.value })}
          inputMode="decimal"
          placeholder="Dscto."
          aria-label={label}
          aria-invalid={!!error}
          className="rounded-l-none text-right tabular-nums"
        />
      </div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  )
}
