import { useState } from 'react'
import { calcularVenta, type Descuento, descuentoInput, sinDescuento } from '@/features/ventas/importes'
import { useQuery } from '@/hooks/use-query'
import { inventarioService } from '@/services/inventario.service'
import { comprobantesService } from '@/services/ventas.service'
import type { MetodoPago, Producto } from '@/types'

interface Linea {
  productoId: string
  cantidad: number
  descuento: Descuento
}

/** Lo que se está vendiendo: productos, descuentos, método de pago e importes. Lo usan Óptica y Nueva venta. */
export function useCarrito() {
  const { data: inventario } = useQuery(() => inventarioService.listar())
  const { data: config } = useQuery(() => comprobantesService.configuracion())
  const [lineas, setLineas] = useState<Linea[]>([])
  const [descuentoGlobal, setDescuentoGlobal] = useState(sinDescuento)
  const [metodoPago, setMetodoPago] = useState<MetodoPago | ''>('')
  /** Ya se intentó vender: se muestran los campos que faltan */
  const [intentado, setIntentado] = useState(false)

  // Si otro equipo quitó un producto del inventario, su línea desaparece
  const conProducto = lineas.flatMap((l) => {
    const producto = inventario?.find((p) => p.id === l.productoId)
    return producto ? [{ ...l, producto }] : []
  })
  const importes = calcularVenta(
    conProducto.map((l) => ({ precio: l.producto.precio, cantidad: l.cantidad, descuento: l.descuento })),
    descuentoGlobal,
    config?.porcentajeIgv,
  )
  const items = conProducto.map((l, i) => ({ ...l, ...importes.lineas[i], sinStock: l.cantidad > l.producto.stock }))

  return {
    /** Lo que todavía no está en la venta; undefined mientras carga */
    disponibles: inventario?.filter((p) => !lineas.some((l) => l.productoId === p.id)),
    items,
    importes,
    descuentoGlobal,
    setDescuentoGlobal,
    metodoPago,
    setMetodoPago,
    intentado,
    setIntentado,
    valido: items.length > 0 && !!metodoPago && importes.valido && !items.some((i) => i.sinStock),
    agregar: (p: Producto, cantidad = 1) =>
      setLineas((ls) => [...ls, { productoId: p.id, cantidad: Math.min(cantidad, p.stock), descuento: sinDescuento }]),
    cambiar: (id: string, cambio: Partial<Pick<Linea, 'cantidad' | 'descuento'>>) =>
      setLineas((ls) => ls.map((l) => (l.productoId === id ? { ...l, ...cambio } : l))),
    quitar: (id: string) => setLineas((ls) => ls.filter((l) => l.productoId !== id)),
    /** Parte de la venta que va a la API */
    datosVenta: () => ({
      items: items.map((i) => ({ productoId: Number(i.productoId), cantidad: i.cantidad, descuento: descuentoInput(i.descuento) })),
      descuentoGlobal: descuentoInput(descuentoGlobal),
      metodoPago: metodoPago as MetodoPago,
      total: importes.total,
    }),
  }
}

export type Carrito = ReturnType<typeof useCarrito>
