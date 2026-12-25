import { useMemo, useState } from 'react'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { clientesColumns } from '@/features/clientes/clientes-columns'
import { HistorialDialog } from '@/features/clientes/HistorialDialog'
import { useQuery } from '@/hooks/use-query'
import { clientesService } from '@/services/clientes.service'
import type { Cliente } from '@/types'

export function ClientesPage() {
  const { data, loading } = useQuery(() => clientesService.listar())
  const [historial, setHistorial] = useState<Cliente | null>(null)
  const columns = useMemo(() => clientesColumns({ onHistorial: setHistorial }), [])

  return (
    <>
      <PageHeader title="Clientes" description="Pacientes registrados en el centro. Los nuevos se agregan desde Admisión." />
      <Card>
        <CardContent>
          <DataTable columns={columns} data={data ?? []} loading={loading} searchPlaceholder="Buscar por nombre, documento o HC…" />
        </CardContent>
      </Card>
      <HistorialDialog cliente={historial} onOpenChange={(o) => !o && setHistorial(null)} />
    </>
  )
}
