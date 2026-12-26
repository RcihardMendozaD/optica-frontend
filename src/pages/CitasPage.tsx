import { PlusIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { DataTable } from '@/components/shared/DataTable'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { citasColumns } from '@/features/citas/citas-columns'
import { HistorialDialog } from '@/features/clientes/HistorialDialog'
import { type AccionCita, DialogoCita } from '@/features/citas/DialogoCita'
import { useQuery } from '@/hooks/use-query'
import { hoy } from '@/lib/format'
import { citasService } from '@/services/citas.service'
import type { Cliente } from '@/types'

type Filtro = 'todas' | 'hoy' | 'proximas' | 'pasadas'

export function CitasPage() {
  const { data, loading } = useQuery(() => citasService.listar())
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [historial, setHistorial] = useState<Cliente | null>(null)
  const [accion, setAccion] = useState<AccionCita | null>(null)
  const columns = useMemo(() => citasColumns({ onHistorial: setHistorial, onAccion: setAccion }), [])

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
        description="Agenda completa del centro y estado de cada atención."
        actions={
          <Button asChild>
            <Link to="/admision">
              <PlusIcon /> Nueva cita
            </Link>
          </Button>
        }
      />
      <Card>
        <CardContent>
          <DataTable
            columns={columns}
            data={citas}
            loading={loading}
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
      <DialogoCita accion={accion} citas={data} onClose={() => setAccion(null)} />
      <HistorialDialog cliente={historial} onOpenChange={(o) => !o && setHistorial(null)} />
    </>
  )
}
