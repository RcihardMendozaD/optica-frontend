import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheckIcon, CircleXIcon, EyeIcon, Loader2Icon, PrinterIcon, ShoppingBagIcon } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { CabeceraPaciente } from '@/components/shared/CabeceraPaciente'
import { SelectField, TextField } from '@/components/shared/form-fields'
import { PrintDialog } from '@/components/shared/PrintDialog'
import { Seccion } from '@/components/shared/Seccion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { FieldLegend, FieldSet } from '@/components/ui/field'
import { Label } from '@/components/ui/label'
import { SelectorProducto } from '@/features/inventario/SelectorProducto'
import { periodoValido } from '@/features/medicamentos/medicamento-utils'
import { RecetaMedicamentos } from '@/features/medicamentos/RecetaMedicamentos'
import { OrdenLaboratorioDoc } from '@/features/ordenes/OrdenLaboratorioDoc'
import {
  MATERIALES,
  METODOS_PAGO,
  MONTURAS,
  type OrdenValues,
  TIPOS_LENTE,
  TRATAMIENTOS,
  ventaInicial,
  ventaSchema,
  type VentaValues,
} from '@/features/ordenes/orden-schema'
import { ResumenVenta } from '@/features/ordenes/ResumenVenta'
import { RecetaResumen } from '@/features/recetas/RecetaResumen'
import { useQuery } from '@/hooks/use-query'
import { formatMoneda, hoy } from '@/lib/format'
import { cn } from '@/lib/utils'
import { citasService } from '@/services/citas.service'
import { ApiError, notifyDataChange } from '@/services/http'
import { inventarioService } from '@/services/inventario.service'
import type { CitaDetalle, MetodoPago, ResultadoOptica } from '@/types'

interface Props {
  cita: CitaDetalle
  onFinalizado: () => void
}

/** Panel de Óptica: receta importada + lo que se lleva del inventario + orden para el fabricante. */
export function OrdenLaboratorioForm({ cita, onFinalizado }: Props) {
  const form = useForm<VentaValues>({ resolver: zodResolver(ventaSchema), defaultValues: ventaInicial })
  const { data: inventario } = useQuery(() => inventarioService.listar())
  const [preview, setPreview] = useState<OrdenValues | null>(null)
  const [enviando, setEnviando] = useState<ResultadoOptica | null>(null)
  const [medicamentos, setMedicamentos] = useState(cita.medicamentos ?? [])
  const [mostrarErrores, setMostrarErrores] = useState(false)
  const finalizada = !!cita.resultadoOptica

  const [conLunas, monturaId, lunaId, cantidad] = useWatch({ control: form.control, name: ['conLunas', 'monturaId', 'lunaId', 'cantidadLunas'] })
  const cantidadLunas = Number(cantidad)
  const montura = inventario?.find((p) => p.id === monturaId)
  const luna = conLunas ? inventario?.find((p) => p.id === lunaId) : undefined
  const total = (montura?.precio ?? 0) + (luna?.precio ?? 0) * cantidadLunas

  const ordenDe = (v: VentaValues): OrdenValues => ({
    montura: v.montura,
    modeloMontura: montura ? `${montura.codigo} ${montura.nombre}` : '',
    tipoLente: v.tipoLente,
    material: v.material,
    tratamientos: v.tratamientos,
    alturaPupilar: v.alturaPupilar,
    observaciones: v.observaciones,
  })

  async function finalizar(resultado: ResultadoOptica, guardar: () => Promise<string>) {
    if (!medicamentos.every(periodoValido)) {
      setMostrarErrores(true)
      toast.error('Indica el periodo en horas de cada medicamento de la receta.')
      return
    }
    setEnviando(resultado)
    try {
      toast.success(await guardar())
      onFinalizado()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo finalizar la atención.')
      // Otro equipo vendió o atendió antes: se recargan el stock y la cola
      if (err instanceof ApiError && err.status === 409) notifyDataChange()
    } finally {
      setEnviando(null)
    }
  }

  const marcarErrores = () => toast.error('Revisa los campos marcados en rojo.')

  const comprar = form.handleSubmit(
    (v) =>
      finalizar('COMPRO', async () => {
        const venta = await citasService.vender(
          cita,
          { monturaId: Number(v.monturaId), lunaId: v.conLunas ? Number(v.lunaId) : null, cantidadLunas: Number(v.cantidadLunas), metodoPago: v.metodoPago as MetodoPago },
          v.conLunas ? ordenDe(v) : null,
          medicamentos,
        )
        return `Venta de ${formatMoneda(venta.total)} registrada. El stock ya se descontó.`
      }),
    marcarErrores,
  )

  // No valida ni usa los datos de la venta
  const noCompro = () =>
    finalizar('NO_COMPRO', async () => {
      await citasService.finalizarSinCompra(cita, medicamentos)
      return `Atención de ${cita.cliente.nombres} finalizada: no compró.`
    })

  async function verOrden() {
    // Para la orden todavía no hace falta el método de pago
    if (await form.trigger(['monturaId', 'lunaId', 'alturaPupilar'])) setPreview(ordenDe(form.getValues()))
    else marcarErrores()
  }

  return (
    <Card>
      <CabeceraPaciente cita={cita} />

      <CardContent className="space-y-6">
        <Seccion titulo="Receta importada desde Optometría" icon={EyeIcon}>
          {cita.receta ? (
            <RecetaResumen receta={cita.receta} />
          ) : (
            <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">Este paciente no tiene receta registrada.</p>
          )}
        </Seccion>

        <RecetaMedicamentos
          value={medicamentos}
          onChange={setMedicamentos}
          mostrarErrores={mostrarErrores}
          soloLectura={finalizada}
        />

        {finalizada ? (
          <ResumenVenta cita={cita} />
        ) : (
          <Seccion titulo="Venta" icon={ShoppingBagIcon} className="space-y-6">
            <Controller
              control={form.control}
              name="conLunas"
              render={({ field }) => (
                <div role="radiogroup" aria-label="Qué se lleva" className="grid gap-3 sm:grid-cols-2">
                  {[
                    { valor: true, titulo: 'Montura y lunas' },
                    { valor: false, titulo: 'Solo montura' },
                  ].map((o) => (
                    <Label
                      key={o.titulo}
                      className={cn('cursor-pointer rounded-md border p-3 transition-colors hover:bg-muted/60', field.value === o.valor && 'border-primary/40 bg-accent')}
                    >
                      <input type="radio" name="conLunas" className="size-4 accent-primary" checked={field.value === o.valor} onChange={() => field.onChange(o.valor)} />
                      {o.titulo}
                    </Label>
                  ))}
                </div>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-4">
              <Controller
                control={form.control}
                name="monturaId"
                render={({ field, fieldState }) => (
                  <SelectorProducto
                    id="montura-inventario"
                    label="Montura"
                    placeholder="Elige del inventario"
                    productos={inventario?.filter((p) => p.categoria === 'Montura')}
                    value={field.value}
                    onChange={field.onChange}
                    cantidad={1}
                    error={fieldState.error}
                    className="sm:col-span-4"
                  />
                )}
              />
              {conLunas && (
                <>
                  <Controller
                    control={form.control}
                    name="lunaId"
                    render={({ field, fieldState }) => (
                      <SelectorProducto
                        id="luna-inventario"
                        label="Luna"
                        placeholder="Elige del inventario"
                        productos={inventario?.filter((p) => p.categoria === 'Luna')}
                        value={field.value}
                        onChange={field.onChange}
                        cantidad={cantidadLunas}
                        error={fieldState.error}
                        className="sm:col-span-3"
                      />
                    )}
                  />
                  <SelectField
                    form={form}
                    name="cantidadLunas"
                    label="Cantidad"
                    options={[
                      { value: '2', label: '2 (par)' },
                      { value: '1', label: '1' },
                    ]}
                  />
                </>
              )}
            </div>

            {conLunas && (
              <div className="space-y-6 rounded-lg border bg-muted/30 p-4">
                <p className="text-sm font-semibold">Orden para el fabricante</p>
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
                <Button type="button" variant="outline" className="w-full" onClick={verOrden}>
                  <PrinterIcon /> Vista previa / imprimir orden para fabricante
                </Button>
              </div>
            )}

            <div className="flex flex-wrap items-end justify-between gap-4">
              <SelectField form={form} name="metodoPago" label="Método de pago" options={METODOS_PAGO} className="sm:w-60" />
              <p className="text-right">
                <span className="block text-sm text-muted-foreground">Total</span>
                <span className="text-2xl font-semibold tabular-nums">{formatMoneda(total)}</span>
              </p>
            </div>
          </Seccion>
        )}
      </CardContent>

      {!finalizada && (
        <CardFooter className="border-t">
          <div className="grid w-full gap-3 sm:grid-cols-2">
            <Button type="button" size="lg" className="bg-success text-white hover:bg-success/85" disabled={!!enviando} onClick={comprar}>
              {enviando === 'COMPRO' ? <Loader2Icon className="animate-spin" /> : <CircleCheckIcon />}
              Comprar y finalizar
            </Button>
            <Button type="button" size="lg" variant="secondary" disabled={!!enviando} onClick={noCompro}>
              {enviando === 'NO_COMPRO' ? <Loader2Icon className="animate-spin" /> : <CircleXIcon />}
              Finalizar (no compró)
            </Button>
          </div>
        </CardFooter>
      )}

      <PrintDialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)} title="Orden de laboratorio" formato="A4">
        {preview && (
          <OrdenLaboratorioDoc numero={cita.id} fecha={hoy()} cliente={cita.cliente} receta={cita.receta} orden={preview} />
        )}
      </PrintDialog>
    </Card>
  )
}
