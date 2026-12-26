import { StoreIcon } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { EstacionAtencion } from '@/components/shared/EstacionAtencion'
import { ResultadoOpticaBadge } from '@/components/shared/StatusBadge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { OrdenLaboratorioForm } from '@/features/ordenes/OrdenLaboratorioForm'
import { useQuery } from '@/hooks/use-query'
import { citasService } from '@/services/citas.service'

type Filtro = 'cola' | 'finalizados'

export function OpticaPage() {
  const { data, loading } = useQuery(() => citasService.listar(), [], 60_000)
  const [filtro, setFiltro] = useState<Filtro>('cola')
  const [params, setParams] = useSearchParams()

  const todas = data ?? []
  const citas = filtro === 'cola' ? todas.filter((c) => c.estado === 'optica') : todas.filter((c) => c.resultadoOptica)
  const seleccionada = todas.find((c) => c.id === params.get('cita') && (c.estado === 'optica' || c.resultadoOptica))
  const seleccionar = (id?: string) => setParams(id ? { cita: id } : {}, { replace: true })

  return (
    <EstacionAtencion
      titulo="Óptica"
      paso={4}
      descripcion="Revisa la receta, elige la montura y las lunas del inventario y registra si el paciente compró."
      icon={StoreIcon}
      ayuda="Revisa su receta importada, elige lo que se lleva y registra si compró o no."
      citas={citas}
      loading={loading && !data}
      seleccionada={seleccionada}
      onSeleccionar={seleccionar}
      aside={(c) => <ResultadoOpticaBadge resultado={c.resultadoOptica} />}
      filtro={
        <Tabs value={filtro} onValueChange={(v) => setFiltro(v as Filtro)}>
          <TabsList className="w-full">
            <TabsTrigger value="cola">En cola</TabsTrigger>
            <TabsTrigger value="finalizados">Finalizados</TabsTrigger>
          </TabsList>
        </Tabs>
      }
    >
      {seleccionada && <OrdenLaboratorioForm key={seleccionada.id} cita={seleccionada} onFinalizado={() => seleccionar()} />}
    </EstacionAtencion>
  )
}
