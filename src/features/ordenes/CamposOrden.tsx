import { Controller, type UseFormReturn } from 'react-hook-form'
import { SelectField, TextField } from '@/components/shared/form-fields'
import { Checkbox } from '@/components/ui/checkbox'
import { FieldLegend, FieldSet } from '@/components/ui/field'
import { Label } from '@/components/ui/label'
import { MATERIALES, MONTURAS, type OrdenFormValues, TIPOS_LENTE, TRATAMIENTOS } from '@/features/ordenes/orden-schema'
import { cn } from '@/lib/utils'

/** Cómo debe hacer las lunas el fabricante. */
export function CamposOrden({ form }: { form: UseFormReturn<OrdenFormValues> }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField form={form} name="montura" label="Tipo de montura" options={MONTURAS} />
        <SelectField form={form} name="tipoLente" label="Tipo de lentes" options={TIPOS_LENTE} />
        <SelectField form={form} name="material" label="Material" options={MATERIALES} />
      </div>
      <Controller
        control={form.control}
        name="tratamientos"
        render={({ field }) => (
          <FieldSet>
            <FieldLegend variant="label">Tratamientos</FieldLegend>
            <div className="grid gap-2 sm:grid-cols-3">
              {TRATAMIENTOS.map((t) => {
                const marcado = field.value.includes(t)
                return (
                  <Label key={t} className={cn('cursor-pointer rounded-md border px-3 py-2 font-normal transition-colors hover:bg-muted/60', marcado && 'border-primary/40 bg-accent')}>
                    <Checkbox checked={marcado} onCheckedChange={(v) => field.onChange(v ? [...field.value, t] : field.value.filter((x) => x !== t))} />
                    {t}
                  </Label>
                )
              })}
            </div>
          </FieldSet>
        )}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField form={form} name="alturaPupilar" label="Altura de pupila (mm)" placeholder="Ej.: 18 mm" />
        <TextField form={form} name="observaciones" label="Observaciones para el taller / fabricante" placeholder="Bisel especial, tinte degradado, entrega urgente…" className="sm:col-span-2" />
      </div>
    </div>
  )
}
