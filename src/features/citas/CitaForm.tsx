import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2Icon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { CamposCita } from '@/features/citas/CamposCita'
import { citaSchema, type CitaValues } from '@/features/citas/cita-schema'
import { formatFecha, hoy } from '@/lib/format'
import { citasService } from '@/services/citas.service'
import type { ClienteInput } from '@/services/clientes.service'
import { ApiError, notifyDataChange } from '@/services/http'
import type { CitaDetalle, Cliente } from '@/types'

interface Props {
  cliente: Cliente
  /** Datos editados del cliente, que se guardan junto con la cita */
  cambios?: ClienteInput
  /** Agenda completa, para ofrecer solo los turnos libres; undefined mientras se carga */
  citas?: CitaDetalle[]
  onCreada: () => void
}

/** Cita de un cliente ya registrado: al enviarse, entra a la cola de Optometría. */
export function CitaForm({ cliente, cambios, citas, onCreada }: Props) {
  const form = useForm<CitaValues>({
    resolver: zodResolver(citaSchema),
    defaultValues: { fecha: hoy(), hora: '', motivo: 'Evaluación integral' },
  })

  async function onSubmit(v: CitaValues) {
    try {
      if (cambios) await citasService.crearActualizandoCliente(cambios, v)
      else await citasService.crear(cliente.id, v)
      toast.success(`Cita creada para ${cliente.nombres}: ${formatFecha(v.fecha)} a las ${v.hora}. Enviado a Optometría.`)
      onCreada()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo registrar la cita.')
      // Otro equipo tomó ese turno: se recarga la agenda para quitarlo
      if (err instanceof ApiError && err.status === 409) notifyDataChange()
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
      <CamposCita form={form} clienteId={cliente.id} citas={citas} />
      <div className="flex justify-end">
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={form.formState.isSubmitting || !citas}>
          {form.formState.isSubmitting && <Loader2Icon className="animate-spin" />}
          Generar cita y enviar a Optometría
        </Button>
      </div>
    </form>
  )
}
