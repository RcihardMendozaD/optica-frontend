import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { HistorialDialog } from '@/features/clientes/HistorialDialog'
import { AgendaHoy } from '@/features/citas/AgendaHoy'
import { BuscarCliente } from '@/features/citas/BuscarCliente'
import { CitaForm } from '@/features/citas/CitaForm'
import { type AccionCita, DialogoCita } from '@/features/citas/DialogoCita'
import { useQuery } from '@/hooks/use-query'
import { nombreCompleto } from '@/lib/format'
import { citasService } from '@/services/citas.service'
import { type ClienteInput, clientesService } from '@/services/clientes.service'
import type { Cliente } from '@/types'

export function AdmisionPage() {
  const { data, loading } = useQuery(() => citasService.listar(), [], 60_000)
  const [params, setParams] = useSearchParams()
  const clienteId = params.get('cliente')
  const { data: encontrado } = useQuery(async () => (clienteId ? clientesService.obtener(clienteId) : null), [clienteId])
  const cliente = clienteId && encontrado?.id === clienteId ? encontrado : null
  // Datos corregidos en Registro de cliente: se guardan junto con la cita
  const cambios = (useLocation().state as { cambios?: ClienteInput } | null)?.cambios
  const seleccionar = (id?: string) => setParams(id ? { cliente: id } : {}, { replace: true })
  const [historial, setHistorial] = useState<Cliente | null>(null)
  const [accion, setAccion] = useState<AccionCita | null>(null)

  return (
    <>
      <PageHeader title="Admisión" step={1} description="Busca al cliente registrado y genera su cita. Al guardarla pasa a la cola de Optometría." />
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Nueva cita</CardTitle>
            <CardDescription>{cliente ? 'Elige la fecha, la hora y el motivo de la consulta.' : 'Busca al cliente por su documento.'}</CardDescription>
            {cliente && (
              <CardAction>
                <Button variant="outline" size="sm" onClick={() => seleccionar()}>
                  Cambiar cliente
                </Button>
              </CardAction>
            )}
          </CardHeader>
          <CardContent>
            {cliente ? (
              <div className="space-y-5">
                <dl className="grid gap-4 rounded-lg border bg-muted/40 p-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Dato etiqueta="Cliente" valor={nombreCompleto(cambios ?? cliente)} />
                  <Dato etiqueta="Documento" valor={`${cliente.tipoDocumento} ${cliente.documento}`} />
                  <Dato etiqueta="Historia clínica" valor={cliente.numeroHistoria} />
                  <Dato etiqueta="Teléfono" valor={(cambios ?? cliente).telefono} />
                </dl>
                {cambios && (
                  <p role="status" className="text-sm text-muted-foreground">
                    Los datos corregidos del cliente se guardarán al generar la cita.
                  </p>
                )}
                <CitaForm key={cliente.id} cliente={cliente} cambios={cambios} citas={data} onCreada={() => seleccionar()} />
              </div>
            ) : (
              <BuscarCliente onEncontrado={(c) => seleccionar(c.id)} />
            )}
          </CardContent>
        </Card>

        <AgendaHoy citas={data} loading={loading} onHistorial={setHistorial} onAccion={setAccion} />
      </div>
      <DialogoCita accion={accion} citas={data} onClose={() => setAccion(null)} />
      <HistorialDialog cliente={historial} onOpenChange={(o) => !o && setHistorial(null)} />
    </>
  )
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{etiqueta}</dt>
      <dd className="font-medium break-words">{valor}</dd>
    </div>
  )
}
