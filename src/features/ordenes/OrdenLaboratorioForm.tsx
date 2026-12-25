import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheckIcon, CircleXIcon, Loader2Icon, PrinterIcon } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { SelectField, TextField } from '@/components/shared/form-fields'
import { PrintDialog } from '@/components/shared/PrintDialog'
import { ResultadoOpticaBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { FieldLegend, FieldSet } from '@/components/ui/field'
import { Label } from '@/components/ui/label'
import { periodoValido } from '@/features/medicamentos/medicamento-utils'
import { RecetaMedicamentos } from '@/features/medicamentos/RecetaMedicamentos'
import { OrdenLaboratorioDoc } from '@/features/ordenes/OrdenLaboratorioDoc'
import { MATERIALES, MONTURAS, ordenInicial, ordenSchema, type OrdenValues, TIPOS_LENTE, TRATAMIENTOS } from '@/features/ordenes/orden-schema'
import { RecetaResumen } from '@/features/recetas/RecetaResumen'
import { hoy, nombreCompleto } from '@/lib/format'
import { cn } from '@/lib/utils'
import { citasService } from '@/services/citas.service'
import type { CitaDetalle, ResultadoOptica } from '@/types'

interface Props {
  cita: CitaDetalle
  onFinalizado: () => void
}

/** Panel de Óptica: receta importada + orden para el fabricante + resultado de la venta. */
export function OrdenLaboratorioForm({ cita, onFinalizado }: Props) {
  const form = useForm<OrdenValues>({ resolver: zodResolver(ordenSchema), defaultValues: ordenInicial })
  const [preview, setPreview] = useState<OrdenValues | null>(null)
  const [enviando, setEnviando] = useState<ResultadoOptica | null>(null)
  const [medicamentos, setMedicamentos] = useState(cita.medicamentos ?? [])
  const [mostrarErrores, setMostrarErrores] = useState(false)
  const finalizada = !!cita.resultadoOptica

  const finalizar = (resultado: ResultadoOptica) =>
    form.handleSubmit(async (orden) => {
      if (!medicamentos.every(periodoValido)) {
        setMostrarErrores(true)
        toast.error('Indica el periodo en horas de cada medicamento de la receta.')
        return
      }
      setEnviando(resultado)
      try {
        await citasService.finalizarOptica(cita.id, resultado, orden, medicamentos)
        toast.success(
          resultado === 'COMPRO'
            ? `Venta registrada: se generó la orden de laboratorio de ${cita.cliente.nombres}.`
            : 'Atención guardada en el historial con la etiqueta NO COMPRÓ.',
        )
        onFinalizado()
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'No se pudo finalizar la atención.')
      } finally {
        setEnviando(null)
      }
    })

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-lg">{nombreCompleto(cita.cliente)}</CardTitle>
        <CardDescription>
          Doc.: {cita.cliente.documento} · Tel.: {cita.cliente.telefono}
        </CardDescription>
        <CardAction>
          {finalizada ? <ResultadoOpticaBadge resultado={cita.resultadoOptica} /> : <Badge variant="secondary">Orden de laboratorio</Badge>}
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-medium">Receta importada desde Optometría</p>
          {cita.receta ? (
            <RecetaResumen receta={cita.receta} />
          ) : (
            <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">Este paciente no tiene receta registrada.</p>
          )}
        </div>

        <RecetaMedicamentos
          value={medicamentos}
          onChange={setMedicamentos}
          mostrarErrores={mostrarErrores}
          soloLectura={finalizada}
        />

        <fieldset disabled={finalizada} className="space-y-6 disabled:opacity-60">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField form={form} name="montura" label="Tipo de montura" options={MONTURAS} />
            <TextField form={form} name="modeloMontura" label="Código / modelo de montura" placeholder="Ej.: LUM-402 Negro mate" />
            <SelectField form={form} name="tipoLente" label="Tipo de lentes" options={TIPOS_LENTE} />
            <SelectField form={form} name="material" label="Material" options={MATERIALES} />
          </div>

          <Controller
            control={form.control}
            name="tratamientos"
            render={({ field }) => (
              <FieldSet>
                <FieldLegend variant="label">Tratamientos</FieldLegend>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {TRATAMIENTOS.map((t) => {
                    const marcado = field.value.includes(t)
                    return (
                      <Label
                        key={t}
                        className={cn(
                          'cursor-pointer rounded-md border p-2.5 font-normal transition-colors hover:bg-muted/60',
                          marcado && 'border-primary/40 bg-accent',
                        )}
                      >
                        <Checkbox
                          checked={marcado}
                          onCheckedChange={(v) => field.onChange(v ? [...field.value, t] : field.value.filter((x) => x !== t))}
                        />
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
            <TextField
              form={form}
              name="observaciones"
              label="Observaciones para el taller / fabricante"
              placeholder="Bisel especial, tinte degradado, entrega urgente…"
              className="sm:col-span-2"
            />
          </div>
        </fieldset>
      </CardContent>

      <CardFooter className="flex-col gap-3 border-t">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={form.handleSubmit((v) => setPreview(v), () => toast.error('Revisa los campos marcados en rojo.'))}
        >
          <PrinterIcon /> Vista previa / imprimir orden para fabricante
        </Button>
        {!finalizada && (
          <div className="grid w-full gap-3 sm:grid-cols-2">
            <Button type="button" size="lg" className="bg-success text-white hover:bg-success/85" disabled={!!enviando} onClick={finalizar('COMPRO')}>
              {enviando === 'COMPRO' ? <Loader2Icon className="animate-spin" /> : <CircleCheckIcon />}
              Comprar y finalizar
            </Button>
            <Button type="button" size="lg" variant="secondary" disabled={!!enviando} onClick={finalizar('NO_COMPRO')}>
              {enviando === 'NO_COMPRO' ? <Loader2Icon className="animate-spin" /> : <CircleXIcon />}
              Finalizar (no compró)
            </Button>
          </div>
        )}
      </CardFooter>

      <PrintDialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)} title="Orden de laboratorio" formato="A4">
        {preview && (
          <OrdenLaboratorioDoc numero={cita.id} fecha={hoy()} cliente={cita.cliente} receta={cita.receta} orden={preview} />
        )}
      </PrintDialog>
    </Card>
  )
}
