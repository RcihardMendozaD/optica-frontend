import { FileHeartIcon } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { PatientQueue } from '@/components/shared/PatientQueue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { HistoriaClinicaForm } from '@/features/oftalmologia/HistoriaClinicaForm'
import { useQuery } from '@/hooks/use-query'
import { citasService } from '@/services/citas.service'

export function OftalmologiaPage() {
  const { data, loading } = useQuery(() => citasService.listarPorEstado('oftalmologia'))
  const [params, setParams] = useSearchParams()
  const seleccionada = data?.find((c) => c.id === params.get('cita'))
  const seleccionar = (id?: string) => setParams(id ? { cita: id } : {}, { replace: true })

  return (
    <>
      <PageHeader title="Oftalmología" step={3} description="Historia clínica oftalmológica precargada con los datos de Admisión y Optometría." />
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="h-fit lg:col-span-3">
          <CardHeader>
            <CardTitle>Cola de Oftalmología</CardTitle>
          </CardHeader>
          <CardContent>
            <PatientQueue
              items={data ?? []}
              loading={loading}
              selectedId={seleccionada?.id}
              onSelect={(c) => seleccionar(c.id)}
              emptyText="No hay pacientes en espera."
              meta={(c) => `${c.hora} · Derivado de Optometría`}
            />
          </CardContent>
        </Card>

        <div className="min-w-0 lg:col-span-9">
          {seleccionada ? (
            <HistoriaClinicaForm key={seleccionada.id} cita={seleccionada} onDerivado={() => seleccionar()} />
          ) : (
            <Card>
              <EmptyState
                icon={FileHeartIcon}
                title="Selecciona un paciente derivado"
                description="Se abrirá su historia clínica oftalmológica precargada (modo volátil: no se guarda)."
              />
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
