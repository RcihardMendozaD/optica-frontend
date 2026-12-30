import { MinusIcon, PlusIcon, ShoppingCartIcon, Trash2Icon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SelectorProducto } from '@/features/inventario/SelectorProducto'
import { CampoDescuento } from '@/features/ventas/CampoDescuento'
import type { Carrito } from '@/features/ventas/use-carrito'
import { formatMoneda } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { CategoriaProducto } from '@/types'

export interface Buscador {
  id: string
  label: string
  placeholder: string
  /** Sin categorías: todo el inventario */
  categorias?: CategoriaProducto[]
  /** Unidades con las que entra a la venta */
  cantidad?: number
}

/** Tabla si la lista tiene ancho para eso; si no, cada producto en varias líneas */
const columnas = '@xl:grid @xl:grid-cols-[minmax(0,1fr)_7rem_8rem_6rem_2rem] @xl:items-center @xl:gap-4'

/** Buscadores para agregar productos y la lista de lo que se lleva el cliente, con cantidad y descuento. */
export function ListaProductos({ carrito, buscadores, vacio }: { carrito: Carrito; buscadores: Buscador[]; vacio: string }) {
  const { disponibles, items, intentado } = carrito
  const falta = intentado && !items.length
  return (
    <div className="@container space-y-4">
      <div className={cn('grid gap-3', buscadores.length > 1 && '@xl:grid-cols-3')}>
        {buscadores.map((b) => (
          <SelectorProducto
            key={b.id}
            id={b.id}
            label={b.label}
            placeholder={b.placeholder}
            productos={disponibles?.filter((p) => !b.categorias || b.categorias.includes(p.categoria))}
            value=""
            onChange={(id) => {
              const producto = disponibles?.find((p) => p.id === id)
              if (producto) carrito.agregar(producto, b.cantidad)
            }}
            cantidad={1}
          />
        ))}
      </div>

      {items.length ? (
        <div className="overflow-hidden rounded-lg border">
          <div className={cn('hidden border-b bg-muted/50 px-3 py-2 text-xs font-medium text-muted-foreground', columnas)}>
            <span>Producto</span>
            <span className="text-center">Cantidad</span>
            <span>Descuento</span>
            <span className="text-right">Importe</span>
            <span />
          </div>
          <ul aria-label="Productos de la venta" className="divide-y">
            {items.map((i) => {
              const p = i.producto
              return (
                <li key={p.id} className={cn('flex flex-wrap items-center gap-x-4 gap-y-3 p-3', columnas)}>
                  <div className="w-full min-w-0 @xl:w-auto">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-medium break-words">{p.nombre}</span>
                      <Badge variant="secondary">{p.categoria}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {p.codigo} · {formatMoneda(p.precio)} c/u · Stock: {p.stock}
                    </p>
                    {i.sinStock && <p className="text-xs text-destructive">No hay stock suficiente</p>}
                  </div>
                  <div className="flex items-center justify-center gap-1">
                    <Button type="button" variant="outline" size="icon-sm" disabled={i.cantidad <= 1} onClick={() => carrito.cambiar(p.id, { cantidad: i.cantidad - 1 })} aria-label={`Quitar una unidad de ${p.nombre}`}>
                      <MinusIcon />
                    </Button>
                    <span className="w-8 text-center font-medium tabular-nums">{i.cantidad}</span>
                    <Button type="button" variant="outline" size="icon-sm" disabled={i.cantidad >= p.stock} onClick={() => carrito.cambiar(p.id, { cantidad: i.cantidad + 1 })} aria-label={`Agregar una unidad de ${p.nombre}`}>
                      <PlusIcon />
                    </Button>
                  </div>
                  <CampoDescuento label={`Descuento de ${p.nombre}`} value={i.descuento} onChange={(descuento) => carrito.cambiar(p.id, { descuento })} error={i.error} />
                  <span className="ml-auto text-right font-semibold tabular-nums">{formatMoneda(i.total)}</span>
                  <Button type="button" variant="ghost" size="icon-sm" onClick={() => carrito.quitar(p.id)} aria-label={`Quitar ${p.nombre}`}>
                    <Trash2Icon />
                  </Button>
                </li>
              )
            })}
          </ul>
        </div>
      ) : (
        <div className={cn('flex flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center text-muted-foreground', falta && 'border-destructive text-destructive')}>
          <ShoppingCartIcon className="size-6" />
          <p>{falta ? 'Agrega al menos un producto' : vacio}</p>
        </div>
      )}
    </div>
  )
}
