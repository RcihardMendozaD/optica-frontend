import { useMemo, useState } from 'react'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { HistorialDialog } from '@/features/clientes/HistorialDialog'
import { AdmisionForm } from '@/features/citas/AdmisionForm'
import { citasColumns } from '@/features/citas/citas-columns'
import { useQuery } from '@/hooks/use-query'
import { citasService } from '@/services/citas.service'
import type { Cliente } from '@/types'

export function AdmisionPage() {
  const { data, loading } = useQuery(() => citasService.listar())
  const [historial, setHistorial] = useState<Cliente | null>(null)
  const columns = useMemo(() => citasColumns({ onHistorial: setHistorial }), [])

  return (
    <>
      <PageHeader title="Admisión" step={1} description="Registra al paciente y genera su cita. Al guardarla pasa a la cola de Optometría." />
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="h-fit xl:col-span-5">
          <CardHeader>
            <CardTitle>Registro de paciente y cita</CardTitle>
            <CardDescription>Consulta de DNI en RENIEC, con datos de prueba como respaldo.</CardDescription>
          </CardHeader>
          <CardContent>
            <AdmisionForm />
          </CardContent>
        </Card>

        <Card className="xl:col-span-7">
          <CardHeader>
            <CardTitle>Pacientes y registro de citas</CardTitle>
            <CardDescription>Consulta el estado actual o abre el historial de refracciones pasadas.</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable columns={columns} data={data ?? []} loading={loading} searchPlaceholder="Buscar por nombre o documento…" emptyText="No se encontraron pacientes ni citas." pageSize={8} />
          </CardContent>
        </Card>
      </div>
      <HistorialDialog cliente={historial} onOpenChange={(o) => !o && setHistorial(null)} />
    </>
  )
}
