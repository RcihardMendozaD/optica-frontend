import { FileHeartIcon } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { EstacionAtencion } from '@/components/shared/EstacionAtencion'
import { HistoriaClinicaForm } from '@/features/oftalmologia/HistoriaClinicaForm'
import { useQuery } from '@/hooks/use-query'
import { citasService } from '@/services/citas.service'

export function OftalmologiaPage() {
  const { data, loading } = useQuery(() => citasService.listarPorEstado('oftalmologia'), [], 60_000)
  const [params, setParams] = useSearchParams()
  const seleccionada = data?.find((c) => c.id === params.get('cita'))
  const seleccionar = (id?: string) => setParams(id ? { cita: id } : {}, { replace: true })

  return (
    <EstacionAtencion
      titulo="Oftalmología"
      paso={3}
      descripcion="Historia clínica oftalmológica precargada con los datos de Admisión y Optometría."
      icon={FileHeartIcon}
      ayuda="Se abrirá su historia clínica oftalmológica precargada (modo volátil: solo se guarda la receta de medicamentos)."
      citas={data ?? []}
      loading={loading && !data}
      seleccionada={seleccionada}
      onSeleccionar={seleccionar}
    >
      {seleccionada && <HistoriaClinicaForm key={seleccionada.id} cita={seleccionada} onDerivado={() => seleccionar()} />}
    </EstacionAtencion>
  )
}
