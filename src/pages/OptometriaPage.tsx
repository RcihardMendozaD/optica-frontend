import { GlassesIcon } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { EstacionAtencion } from '@/components/shared/EstacionAtencion'
import { OptometriaForm } from '@/features/recetas/OptometriaForm'
import { useQuery } from '@/hooks/use-query'
import { hoy } from '@/lib/format'
import { citasService } from '@/services/citas.service'

export function OptometriaPage() {
  const { data, loading } = useQuery(() => citasService.listarPorEstado('optometria'), [], 60_000)
  const [params, setParams] = useSearchParams()

  // Las citas de días futuros aún no están en este paso
  const citas = (data ?? []).filter((c) => c.fecha <= hoy())
  const seleccionada = citas.find((c) => c.id === params.get('cita'))
  const seleccionar = (id?: string) => setParams(id ? { cita: id } : {}, { replace: true })

  return (
    <EstacionAtencion
      titulo="Optometría"
      paso={2}
      descripcion="Registra la lensometría y la refracción subjetiva, y genera la ficha refractiva A5."
      icon={GlassesIcon}
      ayuda="Registra su lensometría y su refracción subjetiva, y genera su ficha refractiva A5."
      citas={citas}
      loading={loading && !data}
      seleccionada={seleccionada}
      onSeleccionar={seleccionar}
    >
      {seleccionada && <OptometriaForm key={seleccionada.id} cita={seleccionada} onDerivado={() => seleccionar()} />}
    </EstacionAtencion>
  )
}
