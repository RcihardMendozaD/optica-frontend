import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { PatientQueue } from '@/components/shared/PatientQueue'
import { Badge } from '@/components/ui/badge'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { CitaDetalle } from '@/types'

interface EstacionAtencionProps {
  titulo: string
  paso: number
  descripcion: string
  icon: LucideIcon
  /** Qué se hace al elegir un paciente (panel vacío) */
  ayuda: string
  citas: CitaDetalle[]
  loading: boolean
  seleccionada?: CitaDetalle
  onSeleccionar: (id: string) => void
  /** Pestañas u otros controles sobre la cola */
  filtro?: ReactNode
  aside?: (cita: CitaDetalle) => ReactNode
  /** Formulario del paciente seleccionado */
  children: ReactNode
}

/** Pantalla de atención: cola de pacientes a la izquierda y la ficha del elegido a la derecha. */
export function EstacionAtencion(p: EstacionAtencionProps) {
  return (
    <>
      <PageHeader title={p.titulo} step={p.paso} description={p.descripcion} />
      <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Pacientes en {p.titulo}</CardTitle>
            {!p.loading && (
              <CardAction>
                <Badge variant="secondary">{p.citas.length}</Badge>
              </CardAction>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {p.filtro}
            <PatientQueue
              items={p.citas}
              loading={p.loading}
              selectedId={p.seleccionada?.id}
              onSelect={(c) => p.onSeleccionar(c.id)}
              emptyText={`No hay pacientes en ${p.titulo}.`}
              aside={p.aside}
            />
          </CardContent>
        </Card>
        <div className="min-w-0">
          {p.seleccionada ? (
            p.children
          ) : (
            <Card>
              <EmptyState icon={p.icon} title="Selecciona un paciente de la lista" description={p.ayuda} />
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
