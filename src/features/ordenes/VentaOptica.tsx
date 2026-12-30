import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeftIcon, CircleXIcon, Loader2Icon, PrinterIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { CabeceraPaciente } from '@/components/shared/CabeceraPaciente'
import { ConfirmarSalida } from '@/components/shared/ConfirmarSalida'
import { Paso } from '@/components/shared/Paso'
import { PrintDialog } from '@/components/shared/PrintDialog'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { CamposOrden } from '@/features/ordenes/CamposOrden'
import { ordenInicial, ordenSchema, type OrdenFormValues, type OrdenValues } from '@/features/ordenes/orden-schema'
import { OrdenLaboratorioDoc } from '@/features/ordenes/OrdenLaboratorioDoc'
import { RecetaResumen } from '@/features/recetas/RecetaResumen'
import { avisarError, avisarResultado } from '@/features/ventas/avisos'
import { comprobanteInput, useComprobante } from '@/features/ventas/comprobante-schema'
import { DatosComprobante } from '@/features/ventas/DatosComprobante'
import { type Buscador, ListaProductos } from '@/features/ventas/ListaProductos'
import { PanelCobro } from '@/features/ventas/PanelCobro'
import { useCarrito } from '@/features/ventas/use-carrito'
import { hoy } from '@/lib/format'
import { cn } from '@/lib/utils'
import { citasService } from '@/services/citas.service'
import { ApiError, notifyDataChange } from '@/services/http'
import type { CitaDetalle } from '@/types'

const BUSCADORES: Buscador[] = [
  { id: 'agregar-montura', label: 'Montura', placeholder: 'Agregar montura', categorias: ['Montura'] },
  { id: 'agregar-luna', label: 'Lunas', placeholder: 'Agregar lunas (par)', categorias: ['Luna'], cantidad: 2 },
  { id: 'agregar-otro', label: 'Otros productos', placeholder: 'Lentes de contacto, accesorios…', categorias: ['Lente de contacto', 'Accesorio'] },
]

interface Props {
  cita: CitaDetalle
  onVolver: () => void
}

/** Atención en Óptica: receta, lo que se lleva, orden para el fabricante y comprobante, con el cobro al costado. */
export function VentaOptica({ cita, onVolver }: Props) {
  const carrito = useCarrito()
  const orden = useForm<OrdenFormValues>({ resolver: zodResolver(ordenSchema), defaultValues: ordenInicial })
  const comprobante = useComprobante(carrito.importes.total, cita.cliente)
  const [preview, setPreview] = useState<OrdenValues | null>(null)
  const [enviando, setEnviando] = useState<'venta' | 'sin-compra' | null>(null)
  const terminado = useRef(false)

  const montura = carrito.items.find((i) => i.producto.categoria === 'Montura')?.producto
  const llevaLunas = carrito.items.some((i) => i.producto.categoria === 'Luna')
  // Va marcada si hay lunas, salvo que se cambie a mano
  const [ordenElegida, setOrdenElegida] = useState<boolean | null>(null)
  const conOrden = ordenElegida ?? (llevaLunas || !carrito.items.length)
  const { isDirty: ordenConCambios } = orden.formState
  const ordenActual = (): OrdenValues => ({
    ...orden.getValues(),
    modeloMontura: montura ? `${montura.codigo} ${montura.nombre}` : 'Montura propia del paciente',
  })

  async function terminar(tipo: 'venta' | 'sin-compra', accion: () => Promise<void>) {
    setEnviando(tipo)
    try {
      // Si sale bien, los botones quedan bloqueados: la pantalla cambia sola al recargarse la cita
      await accion()
    } catch (err) {
      setEnviando(null)
      avisarError(err, 'No se pudo finalizar la atención.')
      // Otro equipo vendió o atendió antes: se recargan el stock y la cola
      if (err instanceof ApiError && err.status === 409) notifyDataChange()
    }
  }

  async function vender() {
    carrito.setIntentado(true)
    // Todo a la vez, para que se vean los errores juntos
    const correctos = await Promise.all([comprobante.trigger(), !conOrden || orden.trigger()])
    if (!carrito.valido || correctos.includes(false)) {
      toast.error(carrito.items.length ? 'Revisa los campos marcados en rojo.' : 'Agrega al menos un producto.')
      return
    }
    await terminar('venta', async () => {
      const venta = { ...carrito.datosVenta(), comprobante: comprobanteInput(comprobante.getValues()) }
      avisarResultado(await citasService.vender(cita.id, venta, conOrden ? ordenActual() : null))
      terminado.current = true
    })
  }

  const noCompro = () =>
    terminar('sin-compra', async () => {
      await citasService.finalizarSinCompra(cita.id)
      terminado.current = true
      toast.success(`Atención de ${cita.cliente.nombres} finalizada: no compró.`)
      onVolver()
    })

  return (
    <div className="space-y-6">
      <Button type="button" variant="outline" size="sm" onClick={onVolver}>
        <ArrowLeftIcon /> Pacientes en Óptica
      </Button>
      <Card className="pb-0">
        <CabeceraPaciente cita={cita} />
      </Card>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0 space-y-6">
          <Paso numero={1} titulo="Receta" ayuda="Lo que midió Optometría.">
            {cita.receta ? (
              <RecetaResumen receta={cita.receta} />
            ) : (
              <p className="rounded-md border border-dashed p-4 text-muted-foreground">Este paciente no tiene receta registrada.</p>
            )}
          </Paso>
          <Paso numero={2} titulo="Productos que se lleva" ayuda="Elígelos del inventario; se suman a la lista.">
            <ListaProductos carrito={carrito} buscadores={BUSCADORES} vacio="Aún no hay productos. Empieza por la montura o las lunas." />
          </Paso>
          <Paso
            numero={3}
            titulo="Orden para el fabricante"
            ayuda={conOrden ? 'Al cobrar se guarda en Órdenes de trabajo.' : 'Esta venta no creará una orden de trabajo.'}
            aside={
              <Label className="font-normal">
                <Checkbox checked={conOrden} onCheckedChange={(v) => setOrdenElegida(v === true)} /> Crear orden
              </Label>
            }
          >
            <fieldset disabled={!conOrden} className={cn('space-y-5', !conOrden && 'opacity-50')}>
              <CamposOrden form={orden} />
              <Button type="button" variant="outline" className="w-full" onClick={async () => (await orden.trigger()) && setPreview(ordenActual())}>
                <PrinterIcon /> Vista previa / imprimir orden para fabricante
              </Button>
            </fieldset>
          </Paso>
          <Paso numero={4} titulo="Comprobante" ayuda="Boleta o factura, y a nombre de quién sale.">
            <DatosComprobante form={comprobante} />
          </Paso>
        </div>
        <PanelCobro carrito={carrito} comprobante={comprobante} enviando={enviando === 'venta'} bloqueado={!!enviando} onVender={vender}>
          <Button type="button" variant="ghost" className="w-full text-muted-foreground" disabled={!!enviando} onClick={noCompro}>
            {enviando === 'sin-compra' ? <Loader2Icon className="animate-spin" /> : <CircleXIcon />} El paciente no compró
          </Button>
        </PanelCobro>
      </div>

      <PrintDialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)} title="Orden de laboratorio" formato="A4">
        {preview && <OrdenLaboratorioDoc numero="Por asignar" fecha={hoy()} cliente={cita.cliente} receta={cita.receta} orden={preview} />}
      </PrintDialog>
      <ConfirmarSalida modulo="Óptica" hayCambios={() => !terminado.current && (carrito.items.length > 0 || ordenConCambios)} />
    </div>
  )
}
