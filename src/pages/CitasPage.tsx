import { CalendarDaysIcon, ListIcon, PlusIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CalendarioCitas } from '@/features/citas/CalendarioCitas'
import { citasColumns } from '@/features/citas/citas-columns'
import { DetalleCita } from '@/features/citas/DetalleCita'
import { type AccionCita, DialogoCita } from '@/features/citas/DialogoCita'
import { useQuery } from '@/hooks/use-query'
import { hoy } from '@/lib/format'
import { citasService } from '@/services/citas.service'

type Vista = 'calendario' | 'lista'
type Filtro = 'todas' | 'hoy' | 'proximas' | 'pasadas'

export function CitasPage() {
  const { data, loading } = useQuery(() => citasService.listar(), [], 60_000)
  const [vista, setVista] = useState<Vista>('calendario')
  const [dia, setDia] = useState(hoy)
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [detalleId, setDetalleId] = useState<string | null>(null)
  const [accion, setAccion] = useState<AccionCita | null>(null)
  const columns = useMemo(() => citasColumns((c) => setDetalleId(c.id)), [])
  // Al editar o cancelar, el detalle se aparta y vuelve con los datos al día
  const detalle = accion ? undefined : data?.find((c) => c.id === detalleId)

  const citas = (data ?? []).filter((c) => {
    if (filtro === 'hoy') return c.fecha === hoy()
    if (filtro === 'proximas') return c.fecha > hoy()
    if (filtro === 'pasadas') return c.fecha < hoy()
    return true
  })

  return (
    <>
      <PageHeader
        title="Citas"
        description="Haz clic en una cita para ver al paciente, su historial y las opciones."
        actions={
          <>
            <Tabs value={vista} onValueChange={(v) => setVista(v as Vista)}>
              <TabsList aria-label="Vista">
                <TabsTrigger value="calendario">
                  <CalendarDaysIcon /> Calendario
                </TabsTrigger>
                <TabsTrigger value="lista">
                  <ListIcon /> Lista
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button asChild>
              <Link to="/admision">
                <PlusIcon /> Nueva cita
              </Link>
            </Button>
          </>
        }
      />
      {vista === 'calendario' ? (
        loading && !data ? (
          <Skeleton className="h-[36rem] w-full" />
        ) : (
          <CalendarioCitas citas={data ?? []} dia={dia} onDia={setDia} onVer={(c) => setDetalleId(c.id)} />
        )
      ) : (
        <Card>
          <CardContent>
            <DataTable
              columns={columns}
              data={citas}
              loading={loading && !data}
              searchPlaceholder="Buscar por paciente o documento…"
              toolbar={
                <Tabs value={filtro} onValueChange={(v) => setFiltro(v as Filtro)}>
                  <TabsList>
                    <TabsTrigger value="todas">Todas</TabsTrigger>
                    <TabsTrigger value="hoy">Hoy</TabsTrigger>
                    <TabsTrigger value="proximas">Próximas</TabsTrigger>
                    <TabsTrigger value="pasadas">Pasadas</TabsTrigger>
                  </TabsList>
                </Tabs>
              }
            />
          </CardContent>
        </Card>
      )}
      <DetalleCita cita={detalle} onClose={() => setDetalleId(null)} onAccion={setAccion} />
      <DialogoCita accion={accion} citas={data} onClose={() => setAccion(null)} />
    </>
  )
}
