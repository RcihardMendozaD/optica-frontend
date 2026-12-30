import { StoreIcon } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { CabeceraPaciente } from '@/components/shared/CabeceraPaciente'
import { EstacionAtencion } from '@/components/shared/EstacionAtencion'
import { PageHeader } from '@/components/shared/PageHeader'
import { ResultadoOpticaBadge } from '@/components/shared/StatusBadge'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ResumenVenta } from '@/features/ordenes/ResumenVenta'
import { VentaOptica } from '@/features/ordenes/VentaOptica'
import { useQuery } from '@/hooks/use-query'
import { citasService } from '@/services/citas.service'

type Filtro = 'cola' | 'finalizados'

const DESCRIPCION = 'Agrega lo que se lleva el paciente, cobra y emite su boleta o factura.'

export function OpticaPage() {
  const { data, loading } = useQuery(() => citasService.listar(), [], 60_000)
  const [filtro, setFiltro] = useState<Filtro>('cola')
  const [params, setParams] = useSearchParams()

  const todas = data ?? []
  const citas = filtro === 'cola' ? todas.filter((c) => c.estado === 'optica') : todas.filter((c) => c.resultadoOptica)
  const seleccionada = todas.find((c) => c.id === params.get('cita') && (c.estado === 'optica' || c.resultadoOptica))
  const seleccionar = (id?: string) => setParams(id ? { cita: id } : {}, { replace: true })

  // La venta usa toda la pantalla; la lista de pacientes vuelve al terminar
  if (seleccionada && !seleccionada.resultadoOptica)
    return (
      <>
        <PageHeader title="Óptica" step={4} description={DESCRIPCION} />
        <VentaOptica key={seleccionada.id} cita={seleccionada} onVolver={() => seleccionar()} />
      </>
    )

  return (
    <EstacionAtencion
      titulo="Óptica"
      paso={4}
      descripcion={DESCRIPCION}
      icon={StoreIcon}
      ayuda="Verás su receta, agregas lo que se lleva y emites su comprobante."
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
      {seleccionada && (
        <Card key={seleccionada.id}>
          <CabeceraPaciente cita={seleccionada} />
          <CardContent>
            <ResumenVenta cita={seleccionada} />
          </CardContent>
        </Card>
      )}
    </EstacionAtencion>
  )
}
