import { useMemo, useState } from 'react'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { PrintDialog } from '@/components/shared/PrintDialog'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FichaRefractivaDoc } from '@/features/recetas/FichaRefractivaDoc'
import { medicamentosColumns } from '@/features/recetas/medicamentos-columns'
import { recetasColumns } from '@/features/recetas/recetas-columns'
import { useQuery } from '@/hooks/use-query'
import { citasService } from '@/services/citas.service'
import type { RecetaDetalle } from '@/types'

export function RecetasPage() {
  const { data, loading } = useQuery(() => citasService.listar(), [], 60_000)
  const [imprimir, setImprimir] = useState<RecetaDetalle | null>(null)
  const columns = useMemo(() => recetasColumns({ onImprimir: setImprimir }), [])

  const conMedicamentos = (data ?? []).filter((c) => c.medicamentos?.length)
  const refracciones = (data ?? []).flatMap(({ receta, cliente }): RecetaDetalle[] => (receta ? [{ ...receta, cliente }] : []))

  return (
    <>
      <PageHeader title="Recetas" description="Medicamentos recetados en Oftalmología y medidas tomadas en Optometría." />
      <Tabs defaultValue="medicamentos">
        <TabsList>
          <TabsTrigger value="medicamentos">Medicamentos</TabsTrigger>
          <TabsTrigger value="lentes">Medida de lentes</TabsTrigger>
        </TabsList>
        <Card>
          <CardContent>
            <TabsContent value="medicamentos">
              <DataTable
                columns={medicamentosColumns}
                data={conMedicamentos}
                loading={loading}
                searchPlaceholder="Buscar por paciente o medicamento…"
                emptyText="Aún no hay medicamentos recetados."
              />
            </TabsContent>
            <TabsContent value="lentes">
              <DataTable columns={columns} data={refracciones} loading={loading} searchPlaceholder="Buscar por paciente o documento…" />
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>
      <PrintDialog open={!!imprimir} onOpenChange={(o) => !o && setImprimir(null)} title="Ficha refractiva de LUMED" formato="A5">
        {imprimir && <FichaRefractivaDoc cliente={imprimir.cliente} fecha={imprimir.fecha} receta={imprimir} />}
      </PrintDialog>
    </>
  )
}
