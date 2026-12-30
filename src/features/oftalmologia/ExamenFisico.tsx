import { Controller, type UseFormReturn } from 'react-hook-form'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SelectField } from '@/components/shared/form-fields'
import { ESTRUCTURAS, type EstructuraExamen, FONDO_DE_OJO, METODOS_PIO, NORMAL } from '@/features/oftalmologia/catalogos'
import type { HallazgoOjo, HistoriaClinicaValues } from '@/features/oftalmologia/hc-schema'
import { cn } from '@/lib/utils'

interface OjoCardProps {
  titulo: string
  estructura: EstructuraExamen
  value: HallazgoOjo
  onChange: (v: HallazgoOjo) => void
}

/** Hallazgos de un ojo. El texto normal ("Sin alteraciones") se desmarca solo al registrar un hallazgo. */
function OjoCard({ titulo, estructura, value, onChange }: OjoCardProps) {
  const toggle = (opcion: string, marcado: boolean) => {
    const hallazgos = marcado ? [...value.hallazgos, opcion] : value.hallazgos.filter((h) => h !== opcion)
    onChange({ ...value, hallazgos, normal: !hallazgos.length && !value.otros.trim() })
  }

  return (
    <div className="space-y-2.5 rounded-md border bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
        <span className="text-xs font-semibold text-primary">{titulo}</span>
        <Label className="cursor-pointer rounded-md border border-success/30 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
          <Checkbox
            checked={value.normal}
            onCheckedChange={(v) => v === true && onChange({ ...value, normal: true, hallazgos: [], otros: '' })}
          />
          {estructura.normal ?? NORMAL}
        </Label>
      </div>
      {estructura.medida && (
        <Label className="text-xs">
          {estructura.medida}:
          <Input
            value={value.medida}
            onChange={(e) => onChange({ ...value, medida: e.target.value })}
            placeholder="Ej.: 0.3"
            aria-label={`${titulo}: ${estructura.medida}`}
            className="h-8 text-xs"
          />
        </Label>
      )}
      <div className="flex flex-wrap gap-1.5">
        {estructura.opciones.map((op) => {
          const marcado = value.hallazgos.includes(op)
          return (
            <Label
              key={op}
              className={cn(
                'cursor-pointer rounded-md border px-2 py-1 text-xs font-normal transition-colors',
                marcado ? 'border-primary/40 bg-accent text-accent-foreground' : 'bg-muted/40 hover:bg-muted',
              )}
            >
              <Checkbox checked={marcado} onCheckedChange={(v) => toggle(op, v === true)} className="size-3.5" />
              {op}
            </Label>
          )
        })}
      </div>
      <Input
        value={value.otros}
        onChange={(e) => {
          const otros = e.target.value
          onChange({ ...value, otros, normal: !value.hallazgos.length && !otros.trim() })
        }}
        placeholder="Otros hallazgos…"
        aria-label={`${titulo}: otros hallazgos`}
        className="h-8 text-xs"
      />
    </div>
  )
}

function Estructura({ form, estructura }: { form: UseFormReturn<HistoriaClinicaValues>; estructura: EstructuraExamen }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {(['od', 'oi'] as const).map((ojo) => (
        <Controller
          key={ojo}
          control={form.control}
          name={`examen.${estructura.id}_${ojo}`}
          render={({ field }) => (
            <OjoCard
              titulo={ojo === 'od' ? 'Ojo derecho (OD)' : 'Ojo izquierdo (OI)'}
              estructura={estructura}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      ))}
    </div>
  )
}

const bloque = 'space-y-3 rounded-lg border bg-muted/30 p-4'

export function ExamenFisico({ form }: { form: UseFormReturn<HistoriaClinicaValues> }) {
  return (
    <div className="space-y-3">
      {ESTRUCTURAS.map((e) => (
        <div key={e.id} className={bloque}>
          <h4 className="text-sm font-semibold">{e.label}</h4>
          <Estructura form={form} estructura={e} />
        </div>
      ))}

      <div className={bloque}>
        <h4 className="text-sm font-semibold">9. Presión intraocular (PIO)</h4>
        <div className="grid gap-3 md:grid-cols-3">
          {(['od', 'oi'] as const).map((ojo) => (
            <div key={ojo} className="flex items-center gap-2 rounded-md border bg-card p-2.5">
              <span className="w-7 text-xs font-semibold text-primary">{ojo.toUpperCase()}</span>
              <Input placeholder="mmHg (ej. 14)" aria-label={`PIO ${ojo.toUpperCase()} en mmHg`} className="h-8" {...form.register(`pio.${ojo}`)} />
            </div>
          ))}
          <SelectField form={form} name="pio.metodo" label="Método" options={METODOS_PIO} />
        </div>
      </div>

      <div className={bloque}>
        <h4 className="text-sm font-semibold">10. Fondo de ojo</h4>
        {FONDO_DE_OJO.map((e) => (
          <div key={e.id} className="space-y-2 border-t pt-3 first-of-type:border-t-0 first-of-type:pt-0">
            <div className="text-xs font-semibold text-muted-foreground">{e.label}</div>
            <Estructura form={form} estructura={e} />
          </div>
        ))}
      </div>
    </div>
  )
}
