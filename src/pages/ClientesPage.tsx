import { UserPlusIcon } from 'lucide-react'
import { Link } from 'react-router'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { clientesColumns } from '@/features/clientes/clientes-columns'
import { useQuery } from '@/hooks/use-query'
import { clientesService } from '@/services/clientes.service'

export function ClientesPage() {
  const { data, loading } = useQuery(() => clientesService.listar())

  return (
    <>
      <PageHeader
        title="Clientes"
        description="Pacientes registrados en el centro."
        actions={
          <Button asChild>
            <Link to="/registro-cliente">
              <UserPlusIcon /> Registrar cliente
            </Link>
          </Button>
        }
      />
      <Card>
        <CardContent>
          <DataTable columns={clientesColumns} data={data ?? []} loading={loading} searchPlaceholder="Buscar por nombre, documento o HC…" />
        </CardContent>
      </Card>
    </>
  )
}
