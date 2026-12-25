import { StoreIcon } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { PatientQueue } from '@/components/shared/PatientQueue'
import { ResultadoOpticaBadge } from '@/components/shared/StatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { OrdenLaboratorioForm } from '@/features/ordenes/OrdenLaboratorioForm'
import { useQuery } from '@/hooks/use-query'
import { citasService } from '@/services/citas.service'

type Filtro = 'cola' | 'finalizados'

export function OpticaPage() {
  const { data, loading } = useQuery(() => citasService.listar())
  const [filtro, setFiltro] = useState<Filtro>('cola')
  const [params, setParams] = useSearchParams()

  const todas = data ?? []
  const citas = filtro === 'cola' ? todas.filter((c) => c.estado === 'optica') : todas.filter((c) => c.resultadoOptica)
  const seleccionada = todas.find((c) => c.id === params.get('cita') && (c.estado === 'optica' || c.resultadoOptica))
  const seleccionar = (id?: string) => setParams(id ? { cita: id } : {}, { replace: true })

  return (
    <>
      <PageHeader title="Óptica" step={4} description="Revisa la receta, genera la orden para el fabricante y registra si el paciente compró." />
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="h-fit lg:col-span-4">
          <CardHeader>
            <CardTitle>Óptica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs value={filtro} onValueChange={(v) => setFiltro(v as Filtro)}>
              <TabsList className="w-full">
                <TabsTrigger value="cola">En cola</TabsTrigger>
                <TabsTrigger value="finalizados">Finalizados</TabsTrigger>
              </TabsList>
            </Tabs>
            <PatientQueue
              items={citas}
              loading={loading}
              selectedId={seleccionada?.id}
              onSelect={(c) => seleccionar(c.id)}
              meta={(c) => (c.resultadoOptica ? 'Atención óptica finalizada' : 'Receta lista para laboratorio')}
              aside={(c) => <ResultadoOpticaBadge resultado={c.resultadoOptica} />}
            />
          </CardContent>
        </Card>

        <div className="lg:col-span-8">
          {seleccionada ? (
            <OrdenLaboratorioForm key={seleccionada.id} cita={seleccionada} onFinalizado={() => seleccionar()} />
          ) : (
            <Card>
              <EmptyState
                icon={StoreIcon}
                title="Selecciona un paciente en Óptica"
                description="Revisa su receta importada, genera la orden para el fabricante y registra si compró o no."
              />
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
