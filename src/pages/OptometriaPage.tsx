import { GlassesIcon } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { PatientQueue } from '@/components/shared/PatientQueue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { HistorialDialog } from '@/features/clientes/HistorialDialog'
import { OptometriaForm } from '@/features/recetas/OptometriaForm'
import { useQuery } from '@/hooks/use-query'
import { formatFecha, hoy } from '@/lib/format'
import { citasService } from '@/services/citas.service'
import type { Cliente } from '@/types'

type Filtro = 'hoy' | 'proximas'

export function OptometriaPage() {
  const { data, loading } = useQuery(() => citasService.listarPorEstado('optometria'))
  const [filtro, setFiltro] = useState<Filtro>('hoy')
  const [params, setParams] = useSearchParams()
  const [historial, setHistorial] = useState<Cliente | null>(null)

  const citas = (data ?? []).filter((c) => (filtro === 'hoy' ? c.fecha <= hoy() : c.fecha > hoy()))
  const seleccionada = data?.find((c) => c.id === params.get('cita'))
  const seleccionar = (id?: string) => setParams(id ? { cita: id } : {}, { replace: true })

  return (
    <>
      <PageHeader title="Optometría" step={2} description="Registra la lensometría y la refracción subjetiva, y genera la ficha refractiva A5." />
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="h-fit lg:col-span-4">
          <CardHeader>
            <CardTitle>Cola de Optometría</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs value={filtro} onValueChange={(v) => setFiltro(v as Filtro)}>
              <TabsList className="w-full">
                <TabsTrigger value="hoy">Cola de hoy</TabsTrigger>
                <TabsTrigger value="proximas">Próximas citas</TabsTrigger>
              </TabsList>
            </Tabs>
            <PatientQueue
              items={citas}
              loading={loading}
              selectedId={seleccionada?.id}
              onSelect={(c) => seleccionar(c.id)}
              meta={(c) => (filtro === 'hoy' ? `${c.hora} · ${c.motivo}` : `${formatFecha(c.fecha)} ${c.hora} · ${c.motivo}`)}
            />
          </CardContent>
        </Card>

        <div className="lg:col-span-8">
          {seleccionada ? (
            <OptometriaForm
              key={seleccionada.id}
              cita={seleccionada}
              onVerHistorial={() => setHistorial(seleccionada.cliente)}
              onDerivado={() => seleccionar()}
            />
          ) : (
            <Card>
              <EmptyState
                icon={GlassesIcon}
                title="Selecciona un paciente de la cola"
                description="Registra su lensometría y su refracción subjetiva, y genera su ficha refractiva A5."
              />
            </Card>
          )}
        </div>
      </div>
      <HistorialDialog cliente={historial} onOpenChange={(o) => !o && setHistorial(null)} />
    </>
  )
}
