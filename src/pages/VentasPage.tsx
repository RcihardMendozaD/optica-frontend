import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ventasColumns } from '@/features/ventas/ventas-columns'
import { useQuery } from '@/hooks/use-query'
import { formatMoneda } from '@/lib/format'
import { ventasService } from '@/services/ventas.service'

export function VentasPage() {
  const { data, loading } = useQuery(() => ventasService.listar())
  const ventas = data ?? []
  const total = ventas.reduce((acc, v) => acc + v.total, 0)

  const kpis = [
    { label: 'Ventas registradas', valor: String(ventas.length) },
    { label: 'Importe total', valor: formatMoneda(total) },
    { label: 'Ticket promedio', valor: formatMoneda(ventas.length ? total / ventas.length : 0) },
  ]

  return (
    <>
      <PageHeader title="Ventas" description="Se registran al finalizar una compra en Óptica." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {kpis.map((k) => (
          <Card key={k.label} className="gap-1">
            <CardHeader>
              <CardDescription>{k.label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">{loading && !data ? '…' : k.valor}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent>
          <DataTable columns={ventasColumns} data={ventas} loading={loading} searchPlaceholder="Buscar por paciente o producto…" />
        </CardContent>
      </Card>
    </>
  )
}
