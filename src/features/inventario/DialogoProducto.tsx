import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2Icon } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { SelectField, TextField } from '@/components/shared/form-fields'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CATEGORIAS, productoInput, productoSchema, type ProductoValues, valoresProducto } from '@/features/inventario/producto-schema'
import { ApiError, notifyDataChange } from '@/services/http'
import { inventarioService } from '@/services/inventario.service'
import type { Producto } from '@/types'

export type AccionProducto = { tipo: 'crear' } | { tipo: 'editar' | 'eliminar'; producto: Producto }

interface Props {
  accion: AccionProducto | null
  onClose: () => void
}

/** Ventana para crear, editar o eliminar un producto. */
export function DialogoProducto({ accion, onClose }: Props) {
  return (
    <Dialog open={!!accion} onOpenChange={(o) => !o && onClose()}>
      {accion?.tipo === 'crear' && <Formulario onClose={onClose} />}
      {accion?.tipo === 'editar' && <Formulario key={accion.producto.id} producto={accion.producto} onClose={onClose} />}
      {accion?.tipo === 'eliminar' && <Eliminar key={accion.producto.id} producto={accion.producto} onClose={onClose} />}
    </Dialog>
  )
}

function avisarError(err: unknown, texto: string) {
  toast.error(err instanceof Error ? err.message : texto)
  // Otro equipo ya lo eliminó o cambió su stock: se recarga la lista
  if (err instanceof ApiError && (err.status === 404 || err.status === 409)) notifyDataChange()
}

function Formulario({ producto, onClose }: { producto?: Producto; onClose: () => void }) {
  const form = useForm<ProductoValues>({ resolver: zodResolver(productoSchema), defaultValues: valoresProducto(producto) })
  const { isDirty, isSubmitting } = form.formState

  async function onSubmit(v: ProductoValues) {
    try {
      if (producto) await inventarioService.editar(producto, productoInput(v))
      else await inventarioService.registrar(productoInput(v))
      toast.success(producto ? `${v.nombre} actualizado.` : `${v.nombre} agregado al inventario.`)
      onClose()
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && err.message.includes('código')) form.setError('codigo', { message: err.message }, { shouldFocus: true })
      else {
        avisarError(err, 'No se pudo guardar el producto.')
        // El producto abierto ya no es el actual
        if (err instanceof ApiError && err.status === 409) onClose()
      }
    }
  }

  return (
    <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>{producto ? 'Editar producto' : 'Nuevo producto'}</DialogTitle>
        <DialogDescription>{producto ? `${producto.codigo} · ${producto.nombre}` : 'Todos los campos son obligatorios.'}</DialogDescription>
      </DialogHeader>
      <form id="producto" onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-6">
        <TextField form={form} name="codigo" label="Código" placeholder="LUM-402" autoComplete="off" className="sm:col-span-2" />
        <TextField form={form} name="nombre" label="Producto" placeholder="Montura acetato rectangular" autoComplete="off" className="sm:col-span-4" />
        <SelectField form={form} name="categoria" label="Categoría" options={CATEGORIAS} className="sm:col-span-3" />
        <TextField form={form} name="marca" label="Marca" placeholder="Ray-Ban" autoComplete="off" className="sm:col-span-3" />
        <TextField form={form} name="precio" label="Precio (S/)" placeholder="180.00" inputMode="decimal" className="sm:col-span-2" />
        <TextField form={form} name="stock" label="Stock" placeholder="0" inputMode="numeric" className="sm:col-span-2" />
        <TextField form={form} name="stockMinimo" label="Stock mínimo" placeholder="0" inputMode="numeric" className="sm:col-span-2" />
      </form>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Volver
        </Button>
        <Button type="submit" form="producto" disabled={!isDirty || isSubmitting}>
          {isSubmitting && <Loader2Icon className="animate-spin" />}
          {producto ? 'Guardar cambios' : 'Agregar producto'}
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

function Eliminar({ producto, onClose }: { producto: Producto; onClose: () => void }) {
  const [enviando, setEnviando] = useState(false)

  async function confirmar() {
    setEnviando(true)
    try {
      await inventarioService.eliminar(producto.id)
      toast.success(`${producto.nombre} eliminado del inventario.`)
      onClose()
    } catch (err) {
      avisarError(err, 'No se pudo eliminar el producto.')
      setEnviando(false)
    }
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>¿Eliminar este producto?</DialogTitle>
        <DialogDescription>
          {producto.codigo} · {producto.nombre}
        </DialogDescription>
      </DialogHeader>
      <p className="text-sm">
        Dejará de aparecer en el inventario{producto.stock > 0 && <>, aunque todavía tiene <strong>{producto.stock}</strong> en stock</>}.
      </p>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Volver
        </Button>
        <Button variant="destructive" onClick={confirmar} disabled={enviando}>
          {enviando && <Loader2Icon className="animate-spin" />}
          Eliminar
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
