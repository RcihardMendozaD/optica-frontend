import { ArrowLeftIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ConfirmarSalida } from '@/components/shared/ConfirmarSalida'
import { PageHeader } from '@/components/shared/PageHeader'
import { Paso } from '@/components/shared/Paso'
import { Button } from '@/components/ui/button'
import { avisarError, avisarResultado } from '@/features/ventas/avisos'
import { comprobanteInput, useComprobante, valoresDeCliente } from '@/features/ventas/comprobante-schema'
import { DatosComprobante } from '@/features/ventas/DatosComprobante'
import { ListaProductos } from '@/features/ventas/ListaProductos'
import { PanelCobro } from '@/features/ventas/PanelCobro'
import { SelectorCliente } from '@/features/ventas/SelectorCliente'
import { useCarrito } from '@/features/ventas/use-carrito'
import { useQuery } from '@/hooks/use-query'
import { nombreCompleto } from '@/lib/format'
import { clientesService } from '@/services/clientes.service'
import { ventasService } from '@/services/ventas.service'
import type { Cliente } from '@/types'

const BUSCADORES = [{ id: 'agregar-producto', label: 'Agregar producto', placeholder: 'Busca por código, nombre o marca' }]

/** Venta directa, sin cita: cualquier producto del inventario con su boleta o factura. */
export function NuevaVentaPage() {
  const navigate = useNavigate()
  const { data: clientes } = useQuery(() => clientesService.listar())
  const carrito = useCarrito()
  const form = useComprobante(carrito.importes.total)
  const [cliente, setCliente] = useState<Cliente>()
  const [enviando, setEnviando] = useState(false)
  const vendido = useRef(false)

  function elegirCliente(c: Cliente) {
    setCliente(c)
    form.reset({ ...valoresDeCliente(c), observaciones: form.getValues('observaciones') })
  }

  async function vender() {
    carrito.setIntentado(true)
    const comprobanteOk = await form.trigger()
    if (!comprobanteOk || !carrito.valido) {
      toast.error(carrito.items.length ? 'Revisa los campos marcados en rojo.' : 'Agrega al menos un producto.')
      return
    }
    setEnviando(true)
    try {
      const comprobante = await ventasService.vender({
        ...carrito.datosVenta(),
        clienteId: cliente && Number(cliente.id),
        comprobante: comprobanteInput(form.getValues()),
      })
      vendido.current = true
      avisarResultado(comprobante)
      navigate(`/ventas?comprobante=${comprobante.id}`)
    } catch (err) {
      avisarError(err, 'No se pudo registrar la venta.')
      setEnviando(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Nueva venta"
        description="Para vender sin cita. Si el paciente está en atención, usa Óptica."
        actions={
          <Button asChild variant="outline">
            <Link to="/ventas">
              <ArrowLeftIcon /> Volver a ventas
            </Link>
          </Button>
        }
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0 space-y-6">
          <Paso numero={1} titulo="Productos">
            <ListaProductos carrito={carrito} buscadores={BUSCADORES} vacio="Aún no hay productos." />
          </Paso>
          <Paso
            numero={2}
            titulo="Comprobante"
            ayuda={cliente ? `Cliente registrado: ${nombreCompleto(cliente)}` : 'Boleta o factura, y a nombre de quién sale.'}
            aside={<SelectorCliente clientes={clientes} onElegir={elegirCliente} />}
          >
            <DatosComprobante form={form} />
          </Paso>
        </div>
        <PanelCobro carrito={carrito} comprobante={form} enviando={enviando} onVender={vender} />
      </div>
      <ConfirmarSalida modulo="la venta" hayCambios={() => !vendido.current && carrito.items.length > 0} />
    </>
  )
}
