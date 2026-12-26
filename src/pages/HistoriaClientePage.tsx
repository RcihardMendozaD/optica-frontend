import { ArrowLeftIcon, UserXIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { HistoriaCliente } from '@/features/clientes/HistoriaCliente'
import { useQuery } from '@/hooks/use-query'
import { formatEdad, formatFecha, iniciales, nombreCompleto, orDash } from '@/lib/format'
import { clientesService } from '@/services/clientes.service'
import type { Cliente } from '@/types'

function FichaCliente({ c }: { c: Cliente }) {
  const datos: [string, string][] = [
    [c.tipoDocumento, c.documento],
    ['Edad', formatEdad(c.edad)],
    ['Nacimiento', formatFecha(c.fechaNacimiento)],
    ['Sexo', orDash(c.sexo)],
    ['Teléfono', orDash(c.telefono)],
    ['Correo', orDash(c.correo)],
    ['Ocupación', orDash(c.ocupacion)],
    ['Dirección', orDash(c.direccion)],
  ]
  return (
    <Card>
      <CardContent className="space-y-5">
        <div className="flex items-center gap-4">
          <Avatar className="size-12">
            <AvatarFallback className="font-semibold">{iniciales(c)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h3 className="text-lg font-medium">{nombreCompleto(c)}</h3>
            <p className="text-sm text-muted-foreground">
              Historia clínica {c.numeroHistoria} · Registro: {formatFecha(c.fechaRegistro)}
            </p>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
          {datos.map(([nombre, valor]) => (
            <div key={nombre} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{nombre}</dt>
              <dd className="text-sm font-medium break-words">{valor}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}

export function HistoriaClientePage() {
  const { id = '' } = useParams()
  const { data: cliente, loading } = useQuery(() => clientesService.obtener(id), [id])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Historia del cliente"
        description="Próximas citas, evolución de la medida y cada visita."
        actions={
          <Button asChild variant="outline">
            <Link to="/clientes">
              <ArrowLeftIcon /> Volver a Clientes
            </Link>
          </Button>
        }
      />
      {cliente ? (
        <>
          <FichaCliente c={cliente} />
          <HistoriaCliente clienteId={cliente.id} />
        </>
      ) : loading ? (
        <Skeleton className="h-44 w-full" />
      ) : (
        <Card>
          <EmptyState icon={UserXIcon} title="No se pudo abrir la historia" description="Vuelve a Clientes y selecciona al paciente de la lista." />
        </Card>
      )}
    </div>
  )
}
