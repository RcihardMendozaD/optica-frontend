import { PackagePlusIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { type AccionProducto, DialogoProducto } from '@/features/inventario/DialogoProducto'
import { CATEGORIAS } from '@/features/inventario/producto-schema'
import { productosColumns } from '@/features/inventario/productos-columns'
import { useQuery } from '@/hooks/use-query'
import { inventarioService } from '@/services/inventario.service'
import type { CategoriaProducto } from '@/types'

export function InventarioPage() {
  const { data, loading } = useQuery(() => inventarioService.listar())
  const [categoria, setCategoria] = useState<'todas' | CategoriaProducto>('todas')
  const [accion, setAccion] = useState<AccionProducto | null>(null)
  const columns = useMemo(() => productosColumns(setAccion), [])
  const productos = (data ?? []).filter((p) => categoria === 'todas' || p.categoria === categoria)
  const bajos = (data ?? []).filter((p) => p.stock <= p.stockMinimo).length

  return (
    <>
      <PageHeader
        title="Inventario"
        description={bajos ? `${bajos} producto(s) con stock en el mínimo o por debajo.` : 'Monturas, lunas y accesorios disponibles.'}
        actions={
          <Button onClick={() => setAccion({ tipo: 'crear' })}>
            <PackagePlusIcon /> Nuevo producto
          </Button>
        }
      />
      <Card>
        <CardContent>
          <DataTable
            columns={columns}
            data={productos}
            loading={loading}
            searchPlaceholder="Buscar por código, nombre o marca…"
            toolbar={
              <Select value={categoria} onValueChange={(v) => setCategoria(v as typeof categoria)}>
                <SelectTrigger className="w-full sm:w-52" aria-label="Filtrar por categoría">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas las categorías</SelectItem>
                  {CATEGORIAS.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            }
          />
        </CardContent>
      </Card>
      <DialogoProducto accion={accion} onClose={() => setAccion(null)} />
    </>
  )
}
