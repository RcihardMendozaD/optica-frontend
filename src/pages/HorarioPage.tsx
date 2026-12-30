import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2Icon, TriangleAlertIcon } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { SelectField } from '@/components/shared/form-fields'
import { PageHeader } from '@/components/shared/PageHeader'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { aHora, aMinutos, DURACION_MIN, esModificable, turnosDelDia } from '@/features/citas/horario'
import { useQuery } from '@/hooks/use-query'
import { formatFecha, nombreCompleto } from '@/lib/format'
import { citasService } from '@/services/citas.service'
import { horarioService } from '@/services/horario.service'
import type { HorarioAtencion } from '@/types'

const schema = z
  .object({ apertura: z.string(), cierre: z.string() })
  .refine((v) => aMinutos(v.cierre) - aMinutos(v.apertura) >= DURACION_MIN, { path: ['cierre'], message: 'El cierre debe ser después del inicio' })

const CADA_MEDIA_HORA = Array.from({ length: 48 }, (_, i) => aHora(i * 30))
const MAX_AVISOS = 5

export function HorarioPage() {
  const { data } = useQuery(() => horarioService.obtener())
  return (
    <>
      <PageHeader title="Horario de atención" description="Entre qué horas se pueden dar citas. Vale para todos los días." />
      <Card className="max-w-2xl">
        <CardContent>
          {data ? <Formulario key={`${data.apertura}-${data.cierre}`} actual={data} /> : <Skeleton className="h-48 w-full" />}
        </CardContent>
      </Card>
    </>
  )
}

function Formulario({ actual }: { actual: HorarioAtencion }) {
  const { data: citas } = useQuery(() => citasService.listar())
  const form = useForm<HorarioAtencion>({ resolver: zodResolver(schema), defaultValues: actual, mode: 'onChange' })
  const { isDirty, isSubmitting } = form.formState
  const [apertura, cierre] = useWatch({ control: form.control, name: ['apertura', 'cierre'] })
  const turnos = turnosDelDia({ apertura, cierre })
  const fuera = (citas ?? [])
    .filter((c) => esModificable(c) && (c.hora < apertura || aMinutos(c.hora) + DURACION_MIN > aMinutos(cierre)))
    .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`))
  // La hora guardada siempre se puede elegir, aunque no caiga en media hora
  const horas = [...new Set([...CADA_MEDIA_HORA, actual.apertura, actual.cierre])].sort()

  async function guardar(v: HorarioAtencion) {
    try {
      await horarioService.guardar(v)
      toast.success(`Horario guardado: las citas son de ${v.apertura} a ${v.cierre}.`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar el horario.')
    }
  }

  return (
    <form onSubmit={form.handleSubmit(guardar)} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField form={form} name="apertura" label="Inicio" options={horas} />
        <SelectField form={form} name="cierre" label="Fin" options={horas} />
      </div>
      {turnos.length > 0 && (
        <p className="rounded-lg border bg-muted/40 p-4 text-sm">
          <span className="font-medium">{turnos.length === 1 ? '1 cita' : `${turnos.length} citas`} por día</span>, de {DURACION_MIN} minutos. La
          primera a las {turnos[0]} y la última a las {turnos.at(-1)}.
        </p>
      )}
      {turnos.length > 0 && fuera.length > 0 && (
        <Alert>
          <TriangleAlertIcon />
          <AlertTitle>
            {fuera.length === 1 ? 'Hay 1 cita pendiente fuera de este horario' : `Hay ${fuera.length} citas pendientes fuera de este horario`}
          </AlertTitle>
          <AlertDescription>
            <p>Lo ya agendado no cambia. Para mover una cita, edítala en Citas.</p>
            <ul className="mt-1">
              {fuera.slice(0, MAX_AVISOS).map((c) => (
                <li key={c.id}>
                  {formatFecha(c.fecha)} a las {c.hora} · {nombreCompleto(c.cliente)}
                </li>
              ))}
              {fuera.length > MAX_AVISOS && <li>y {fuera.length - MAX_AVISOS} más</li>}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      <div className="flex justify-end">
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={!isDirty || isSubmitting}>
          {isSubmitting && <Loader2Icon className="animate-spin" />}
          Guardar horario
        </Button>
      </div>
    </form>
  )
}
