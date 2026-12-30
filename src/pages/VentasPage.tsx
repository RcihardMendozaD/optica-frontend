import { PlusIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { comprobantesColumns } from '@/features/ventas/comprobantes-columns'
import { DetalleComprobante } from '@/features/ventas/DetalleComprobante'
import { DialogoEmitir, type VentaPorEmitir } from '@/features/ventas/DialogoEmitir'
import { PanelVentas } from '@/features/ventas/PanelVentas'
import { ventasColumns } from '@/features/ventas/ventas-columns'
import { useQuery } from '@/hooks/use-query'
import { citasService } from '@/services/citas.service'
import { comprobantesService, ventasService } from '@/services/ventas.service'

export function VentasPage() {
  const { data, loading } = useQuery(() => ventasService.listar(), [], 60_000)
  const { data: comprobantes, loading: cargandoComprobantes } = useQuery(() => comprobantesService.listar(), [], 60_000)
  const { data: citas } = useQuery(() => citasService.listar(), [], 60_000)
  const { data: config } = useQuery(() => comprobantesService.configuracion())
  const [porEmitir, setPorEmitir] = useState<VentaPorEmitir | null>(null)
  const [params, setParams] = useSearchParams()

  // Al entrar, pregunta a NubeFacT por los que esperan a SUNAT. Si falla no molesta: se ve en cada comprobante
  useEffect(() => void comprobantesService.sincronizar().catch(() => undefined), [])

  const [verVentas, verComprobantes] = useMemo(() => {
    const ver = (id: string) => setParams({ comprobante: id }, { replace: true })
    return [ventasColumns({ onVer: ver, onEmitir: setPorEmitir }), comprobantesColumns(ver)]
  }, [setParams])
  const mostrar = (id: string | null) => setParams(id ? { comprobante: id } : {}, { replace: true })

  return (
    <>
      <PageHeader
        title="Ventas"
        description="Cómo van las ventas, y sus facturas, boletas y notas."
        actions={
          <Button asChild>
            <Link to="/ventas/nueva">
              <PlusIcon /> Nueva venta
            </Link>
          </Button>
        }
      />
      {config && !config.configurado && (
        <Alert variant="destructive" className="mb-6">
          <AlertTitle>La facturación no está configurada</AlertTitle>
          <AlertDescription>Falta la ruta o el token de NubeFacT en el backend. Hasta entonces no se puede vender.</AlertDescription>
        </Alert>
      )}
      <Tabs defaultValue="resumen">
        <TabsList>
          <TabsTrigger value="resumen">Resumen</TabsTrigger>
          <TabsTrigger value="ventas">Ventas</TabsTrigger>
          <TabsTrigger value="comprobantes">Comprobantes</TabsTrigger>
        </TabsList>
        <TabsContent value="resumen">
          <PanelVentas ventas={data} citas={citas} />
        </TabsContent>
        <TabsContent value="ventas">
          <Card>
            <CardContent>
              <DataTable columns={verVentas} data={data ?? []} loading={loading} searchPlaceholder="Buscar por cliente, producto o número…" />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="comprobantes">
          <Card>
            <CardContent>
              <DataTable columns={verComprobantes} data={comprobantes ?? []} loading={cargandoComprobantes} searchPlaceholder="Buscar por número, tipo o cliente…" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <DetalleComprobante
        id={params.get('comprobante')}
        onVer={mostrar}
        onEmitirOtro={(ventaId) => {
          mostrar(null)
          setPorEmitir(data?.find((v) => v.id === ventaId) ?? null)
        }}
      />
      <DialogoEmitir
        venta={porEmitir}
        onClose={() => setPorEmitir(null)}
        onEmitido={(id) => {
          setPorEmitir(null)
          mostrar(id)
        }}
      />
    </>
  )
}
