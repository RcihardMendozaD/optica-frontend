import { zodResolver } from '@hookform/resolvers/zod'
import { CrosshairIcon, EyeIcon, FileHeartIcon, HistoryIcon, Loader2Icon, PrinterIcon, StoreIcon } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { TextField } from '@/components/shared/form-fields'
import { PrintDialog } from '@/components/shared/PrintDialog'
import { RefraccionTable } from '@/components/shared/RefraccionTable'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FichaRefractivaDoc } from '@/features/recetas/FichaRefractivaDoc'
import { type OptometriaValues, optometriaSchema, valoresIniciales } from '@/features/recetas/receta-schema'
import { formatFecha, nombreCompleto } from '@/lib/format'
import { cn } from '@/lib/utils'
import { citasService } from '@/services/citas.service'
import type { CitaDetalle, EstadoCita } from '@/types'

type Accion = 'imprimir' | 'oftalmologia' | 'optica'

interface OptometriaFormProps {
  cita: CitaDetalle
  onVerHistorial: () => void
  onDerivado: () => void
}

const inputCelda = 'h-8 text-center tabular-nums'

export function OptometriaForm({ cita, onVerHistorial, onDerivado }: OptometriaFormProps) {
  const form = useForm<OptometriaValues>({
    resolver: zodResolver(optometriaSchema),
    defaultValues: valoresIniciales(cita.receta, cita.lensometria),
  })
  const [accion, setAccion] = useState<Accion | null>(null)
  const [ficha, setFicha] = useState<OptometriaValues | null>(null)
  const errors = form.formState.errors

  async function guardar(values: OptometriaValues, destino: Accion) {
    setAccion(destino)
    try {
      const { lensometria, ...receta } = values
      await citasService.guardarOptometria(cita.id, { ...receta, fecha: cita.fecha }, lensometria)
      if (destino === 'imprimir') {
        setFicha(values)
        return
      }
      await citasService.cambiarEstado(cita.id, destino as EstadoCita)
      toast.success(`Evaluación guardada. ${cita.cliente.nombres} pasó a ${destino === 'oftalmologia' ? 'Oftalmología' : 'Óptica'}.`)
      onDerivado()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar la evaluación.')
    } finally {
      setAccion(null)
    }
  }

  const enviar = (destino: Accion) =>
    form.handleSubmit(
      (v) => guardar(v, destino),
      () => toast.error('Revisa los campos marcados en rojo.'),
    )

  const errorOjo = (ojo: 'od' | 'oi', campo: string) =>
    (errors[ojo] as Record<string, { message?: string }> | undefined)?.[campo]?.message

  return (
    <form className="space-y-6" onSubmit={(e) => e.preventDefault()} noValidate>
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-lg">{nombreCompleto(cita.cliente)}</CardTitle>
          <CardDescription>
            Doc.: {cita.cliente.documento} · Edad: {cita.cliente.edad ? `${cita.cliente.edad} años` : '—'} · Tel.: {cita.cliente.telefono} ·
            Cita: {formatFecha(cita.fecha)} {cita.hora}
          </CardDescription>
          <CardAction className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onVerHistorial}>
              <HistoryIcon /> Ver historial
            </Button>
            <Badge variant="secondary" className="hidden sm:inline-flex">En Optometría</Badge>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Lensometría */}
          <section className="space-y-3 rounded-lg border bg-muted/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <CrosshairIcon className="size-4 text-muted-foreground" /> Lensometría (lunas actuales)
              </h3>
              <span className="text-xs text-muted-foreground">No se incluye en la ficha impresa</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(['od', 'oi'] as const).map((ojo) => (
                <div key={ojo} className="rounded-md border bg-card p-3">
                  <div className={cn('mb-2 text-xs font-semibold', ojo === 'od' ? 'text-primary' : 'text-muted-foreground')}>
                    {ojo === 'od' ? 'OD (Derecho)' : 'OI (Izquierdo)'}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['esfera', 'cilindro', 'eje'] as const).map((campo) => {
                      const err = errors.lensometria?.[ojo]?.[campo]
                      return (
                        <Input
                          key={campo}
                          aria-label={`Lensometría ${ojo.toUpperCase()} ${campo}`}
                          aria-invalid={!!err}
                          title={err?.message}
                          placeholder={campo === 'esfera' ? 'ESF' : campo === 'cilindro' ? 'CIL' : 'EJE'}
                          className={inputCelda}
                          {...form.register(`lensometria.${ojo}.${campo}`)}
                        />
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
            <Input
              aria-label="Observación de lunas actuales"
              placeholder="Observación de lunas actuales (ej.: rayadas, sin antirreflejo, progresivo antiguo…)"
              {...form.register('lensometria.observacion')}
            />
          </section>

          {/* Refracción subjetiva */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <EyeIcon className="size-4 text-primary" /> Refracción subjetiva (Ficha refractiva LUMED)
              </h3>
              <Controller
                control={form.control}
                name="borrador"
                render={({ field }) => (
                  <Label className="cursor-pointer text-sm font-normal text-muted-foreground">
                    <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />
                    Marcar receta como BORRADOR
                  </Label>
                )}
              />
            </div>

            <RefraccionTable
              renderOjo={(ojo, campo) => {
                const err = errorOjo(ojo, campo)
                return (
                  <Input
                    aria-label={`${ojo.toUpperCase()} ${campo}`}
                    aria-invalid={!!err}
                    title={err}
                    className={inputCelda}
                    {...form.register(`${ojo}.${campo}`)}
                  />
                )
              }}
              renderDp={() => (
                <Input
                  aria-label="Distancia interpupilar"
                  aria-invalid={!!errors.distanciaPupilar}
                  title={errors.distanciaPupilar?.message}
                                    className="h-10 text-center font-semibold tabular-nums"
                  {...form.register('distanciaPupilar')}
                />
              )}
              renderIntermedia={() => (
                <Input aria-label="Intermedia" placeholder="Ej.: +1.00 D" className="h-8 text-center" {...form.register('intermedia')} />
              )}
              renderCerca={() => (
                <Input aria-label="Cerca" placeholder="Ej.: +2.00 D (compartida para ambos ojos)" className="h-8 text-center" {...form.register('cerca')} />
              )}
            />
            {(errors.od || errors.oi || errors.distanciaPupilar) && (
              <p className="text-sm text-destructive">Hay valores con formato incorrecto (pasa el cursor sobre la celda para ver el detalle).</p>
            )}

            <TextField
              form={form}
              name="optometrista"
              label="Optometrista"
              placeholder="Nombre del optometrista (para la línea de firma en la ficha A5)"
            />
          </section>
        </CardContent>

        <CardFooter className="flex-col gap-3 border-t">
          <Button type="button" variant="outline" className="w-full" disabled={!!accion} onClick={enviar('imprimir')}>
            {accion === 'imprimir' ? <Loader2Icon className="animate-spin" /> : <PrinterIcon />}
            Imprimir ficha refractiva de LUMED (A5)
          </Button>
          <div className="grid w-full gap-3 sm:grid-cols-2">
            <Button type="button" size="lg" disabled={!!accion} onClick={enviar('oftalmologia')}>
              {accion === 'oftalmologia' ? <Loader2Icon className="animate-spin" /> : <FileHeartIcon />}
              Pasa a Oftalmología
            </Button>
            <Button type="button" size="lg" variant="secondary" disabled={!!accion} onClick={enviar('optica')}>
              {accion === 'optica' ? <Loader2Icon className="animate-spin" /> : <StoreIcon />}
              Pasa a Óptica
            </Button>
          </div>
        </CardFooter>
      </Card>

      <PrintDialog open={!!ficha} onOpenChange={(o) => !o && setFicha(null)} title="Ficha refractiva de LUMED" formato="A5">
        {ficha && <FichaRefractivaDoc cliente={cita.cliente} fecha={cita.fecha} receta={ficha} />}
      </PrintDialog>
    </form>
  )
}
