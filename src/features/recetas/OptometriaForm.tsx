import { zodResolver } from '@hookform/resolvers/zod'
import { CrosshairIcon, EyeIcon, FileHeartIcon, Loader2Icon, PrinterIcon, StoreIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { CabeceraPaciente } from '@/components/shared/CabeceraPaciente'
import { SelectField } from '@/components/shared/form-fields'
import { PrintDialog } from '@/components/shared/PrintDialog'
import { RefraccionTable } from '@/components/shared/RefraccionTable'
import { Seccion } from '@/components/shared/Seccion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/features/auth/auth-context'
import { FichaRefractivaDoc } from '@/features/recetas/FichaRefractivaDoc'
import { type OptometriaValues, optometriaSchema, TIPOS_LENTE_ACTUAL, valoresIniciales } from '@/features/recetas/receta-schema'
import { useQuery } from '@/hooks/use-query'
import { nombreCompleto } from '@/lib/format'
import { cn } from '@/lib/utils'
import { citasService } from '@/services/citas.service'
import { doctoresService } from '@/services/doctores.service'
import type { CitaDetalle, EstadoCita } from '@/types'

type Accion = 'imprimir' | 'oftalmologia' | 'optica'

interface OptometriaFormProps {
  cita: CitaDetalle
  onDerivado: () => void
}

const inputCelda = 'h-8 text-center tabular-nums'

export function OptometriaForm({ cita, onDerivado }: OptometriaFormProps) {
  const form = useForm<OptometriaValues>({
    resolver: zodResolver(optometriaSchema),
    defaultValues: valoresIniciales(cita.receta, cita.lensometria),
  })
  const [accion, setAccion] = useState<Accion | null>(null)
  const [ficha, setFicha] = useState<(OptometriaValues & { optometrista: string }) | null>(null)
  const { usuario } = useAuth()
  const { data: doctores } = useQuery(() => doctoresService.listarActivos())
  const errors = form.formState.errors
  const tipoLente = useWatch({ control: form.control, name: 'lensometria.tipoLente' })

  // Si quien inició sesión es doctor, se propone a sí mismo
  useEffect(() => {
    const propio = doctores?.find((d) => d.dni === usuario?.usuario)
    if (propio && !form.getValues('doctorId')) form.setValue('doctorId', propio.id)
  }, [doctores, usuario, form])

  async function guardar(values: OptometriaValues, destino: Accion) {
    setAccion(destino)
    try {
      const { lensometria, ...receta } = values
      await citasService.guardarOptometria(cita.id, receta, { ...lensometria, tipoLente: lensometria.tipoLente || undefined })
      if (destino === 'imprimir') {
        const doctor = doctores?.find((d) => d.id === values.doctorId)
        setFicha({ ...values, optometrista: doctor ? nombreCompleto(doctor) : '' })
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
        <CabeceraPaciente cita={cita} />

        <CardContent className="space-y-6">
          {/* Lensometría */}
          <Seccion
            titulo="Lensometría (lunas actuales)"
            icon={CrosshairIcon}
            aside={<span className="text-xs text-muted-foreground">No se incluye en la ficha impresa</span>}
            className="rounded-lg border bg-muted/30 p-4"
          >
            <div className="space-y-1.5">
              <div role="radiogroup" aria-label="Tipo de lente actual" className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {TIPOS_LENTE_ACTUAL.map((tipo) => (
                  <Label key={tipo} className="cursor-pointer font-normal">
                    <input type="radio" value={tipo} className="size-4 accent-primary" {...form.register('lensometria.tipoLente')} />
                    {tipo}
                  </Label>
                ))}
                {tipoLente && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => form.setValue('lensometria.tipoLente', '', { shouldValidate: form.formState.isSubmitted })}>
                    Quitar
                  </Button>
                )}
              </div>
              <FieldError errors={[errors.lensometria?.tipoLente]} />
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
                          {...form.register(`lensometria.${ojo}.${campo}`, campo === 'cilindro' ? { deps: [`lensometria.${ojo}.eje`] } : {})}
                        />
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="divide-y overflow-hidden rounded-md border bg-card text-sm">
              {(['intermedia', 'cerca'] as const).map((campo) => {
                const err = errors.lensometria?.[campo]
                return (
                  <div key={campo} className="grid grid-cols-[7rem_minmax(0,1fr)] sm:grid-cols-[9rem_minmax(0,1fr)]">
                    <label htmlFor={`lenso-${campo}`} className="flex items-center justify-center border-r bg-muted/40 px-2 font-semibold capitalize">
                      {campo}
                    </label>
                    <div className="p-1.5">
                      <Input
                        id={`lenso-${campo}`}
                        aria-invalid={!!err}
                        title={err?.message}
                        placeholder={campo === 'intermedia' ? 'Ej.: +1.00 D' : 'Ej.: +2.00 D (compartida para ambos ojos)'}
                        className="h-8 text-center"
                        {...form.register(`lensometria.${campo}`)}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
            {(errors.lensometria?.od || errors.lensometria?.oi) && (
              <p className="text-sm text-destructive">
                {[errors.lensometria.od, errors.lensometria.oi].flatMap((o) => [o?.esfera, o?.cilindro, o?.eje]).find((e) => e?.message)?.message}
              </p>
            )}
            <Input
              aria-invalid={!!errors.lensometria?.observacion}
              title={errors.lensometria?.observacion?.message}
              aria-label="Observación de lunas actuales"
              placeholder="Observación de lunas actuales (ej.: rayadas, sin antirreflejo, progresivo antiguo…)"
              {...form.register('lensometria.observacion')}
            />
          </Seccion>

          {/* Refracción subjetiva */}
          <Seccion
            titulo="Refracción subjetiva (Ficha refractiva LUMED)"
            icon={EyeIcon}
            aside={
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
            }
          >
            <RefraccionTable
              renderOjo={(ojo, campo) => {
                const err = errorOjo(ojo, campo)
                return (
                  <Input
                    aria-label={`${ojo.toUpperCase()} ${campo}`}
                    aria-invalid={!!err}
                    title={err}
                    className={inputCelda}
                    {...form.register(`${ojo}.${campo}`, campo === 'cilindro' ? { deps: [`${ojo}.eje`] } : {})}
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
              <p className="text-sm text-destructive">Hay valores incorrectos en la tabla (pasa el cursor sobre la celda para ver el detalle).</p>
            )}

            <SelectField
              form={form}
              name="doctorId"
              label="Optometrista"
              placeholder={doctores?.length === 0 ? 'No hay doctores activos' : 'Elige al doctor'}
              options={(doctores ?? []).map((d) => ({ value: d.id, label: `${nombreCompleto(d)} · ${d.especialidad}` }))}
            />
          </Seccion>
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
