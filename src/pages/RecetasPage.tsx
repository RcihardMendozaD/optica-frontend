import { useMemo, useState } from 'react'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { PrintDialog } from '@/components/shared/PrintDialog'
import { Card, CardContent } from '@/components/ui/card'
import { FichaRefractivaDoc } from '@/features/recetas/FichaRefractivaDoc'
import { recetasColumns } from '@/features/recetas/recetas-columns'
import { useQuery } from '@/hooks/use-query'
import { recetasService } from '@/services/recetas.service'
import type { RecetaDetalle } from '@/types'

export function RecetasPage() {
  const { data, loading } = useQuery(() => recetasService.listar())
  const [imprimir, setImprimir] = useState<RecetaDetalle | null>(null)
  const columns = useMemo(() => recetasColumns({ onImprimir: setImprimir }), [])

  return (
    <>
      <PageHeader title="Recetas" description="Refracciones registradas en Optometría. Reimprime la ficha refractiva cuando la necesites." />
      <Card>
        <CardContent>
          <DataTable columns={columns} data={data ?? []} loading={loading} searchPlaceholder="Buscar por paciente o documento…" />
        </CardContent>
      </Card>
      <PrintDialog open={!!imprimir} onOpenChange={(o) => !o && setImprimir(null)} title="Ficha refractiva de LUMED" formato="A5">
        {imprimir && <FichaRefractivaDoc cliente={imprimir.cliente} fecha={imprimir.fecha} receta={imprimir} />}
      </PrintDialog>
    </>
  )
}
