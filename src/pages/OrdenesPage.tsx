import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { PrintDialog } from '@/components/shared/PrintDialog'
import { ESTADO_ORDEN } from '@/components/shared/StatusBadge'
import { Card, CardContent } from '@/components/ui/card'
import { OrdenLaboratorioDoc } from '@/features/ordenes/OrdenLaboratorioDoc'
import { ordenesColumns } from '@/features/ordenes/ordenes-columns'
import { useQuery } from '@/hooks/use-query'
import { numeroOrden, ordenesService } from '@/services/ordenes.service'
import type { OrdenDetalle } from '@/types'

export function OrdenesPage() {
  const { data, loading } = useQuery(() => ordenesService.listar())
  const [imprimir, setImprimir] = useState<OrdenDetalle | null>(null)

  const columns = useMemo(
    () =>
      ordenesColumns({
        onImprimir: setImprimir,
        onCambiarEstado: async (orden, estado) => {
          try {
            await ordenesService.cambiarEstado(orden.id, estado)
            toast.success(`Orden ${numeroOrden(orden.id)}: ${ESTADO_ORDEN[estado][0]}.`)
          } catch (err) {
            toast.error(err instanceof Error ? err.message : 'No se pudo actualizar la orden.')
          }
        },
      }),
    [],
  )

  return (
    <>
      <PageHeader title="Órdenes de trabajo" description="Pedidos para el fabricante. Se crean al cobrar en Óptica." />
      <Card>
        <CardContent>
          <DataTable columns={columns} data={data ?? []} loading={loading} searchPlaceholder="Buscar por orden o paciente…" />
        </CardContent>
      </Card>
      <PrintDialog open={!!imprimir} onOpenChange={(o) => !o && setImprimir(null)} title="Orden de laboratorio" formato="A4">
        {imprimir && (
          <OrdenLaboratorioDoc
            numero={numeroOrden(imprimir.id)}
            fecha={imprimir.fecha}
            cliente={imprimir.cliente}
            receta={imprimir.receta}
            orden={{
              montura: imprimir.montura,
              modeloMontura: imprimir.modeloMontura ?? '',
              tipoLente: imprimir.tipoLente,
              material: imprimir.material,
              tratamientos: imprimir.tratamientos,
              alturaPupilar: imprimir.alturaPupilar ?? '',
              observaciones: imprimir.observaciones ?? '',
            }}
          />
        )}
      </PrintDialog>
    </>
  )
}
