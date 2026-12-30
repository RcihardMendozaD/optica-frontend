import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2Icon } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { citaSchema, type CitaValues } from '@/features/citas/cita-schema'
import { CamposCita } from '@/features/citas/CamposCita'
import { formatFecha, nombreCompleto } from '@/lib/format'
import { citasService } from '@/services/citas.service'
import { ApiError, notifyDataChange } from '@/services/http'
import type { CitaDetalle } from '@/types'

export interface AccionCita {
  tipo: 'editar' | 'cancelar'
  cita: CitaDetalle
}

interface Props {
  accion: AccionCita | null
  citas?: CitaDetalle[]
  onClose: () => void
}

/** Ventana para editar o cancelar la cita elegida. */
export function DialogoCita({ accion, citas, onClose }: Props) {
  return (
    <Dialog open={!!accion} onOpenChange={(o) => !o && onClose()}>
      {accion?.tipo === 'editar' && <Editar key={accion.cita.id} cita={accion.cita} citas={citas} onClose={onClose} />}
      {accion?.tipo === 'cancelar' && <Cancelar key={accion.cita.id} cita={accion.cita} onClose={onClose} />}
    </Dialog>
  )
}

const resumen = (c: CitaDetalle) => `${nombreCompleto(c.cliente)} · ${formatFecha(c.fecha)} a las ${c.hora}`

function avisarError(err: unknown, texto: string) {
  toast.error(err instanceof Error ? err.message : texto)
  // Otro equipo cambió la agenda: se recarga
  if (err instanceof ApiError && err.status === 409) notifyDataChange()
}

function Editar({ cita, citas, onClose }: { cita: CitaDetalle; citas?: CitaDetalle[]; onClose: () => void }) {
  const form = useForm<CitaValues>({
    resolver: zodResolver(citaSchema),
    defaultValues: { fecha: cita.fecha, hora: cita.hora, motivo: cita.motivo },
  })
  const { isDirty, isSubmitting } = form.formState

  async function onSubmit(v: CitaValues) {
    try {
      await citasService.editar(cita.id, v)
      toast.success(`Cita de ${cita.cliente.nombres} actualizada: ${formatFecha(v.fecha)} a las ${v.hora}.`)
      onClose()
    } catch (err) {
      avisarError(err, 'No se pudo editar la cita.')
    }
  }

  return (
    <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle>Editar cita</DialogTitle>
        <DialogDescription>{resumen(cita)}</DialogDescription>
      </DialogHeader>
      <form id="editar-cita" onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
        <CamposCita form={form} clienteId={cita.clienteId} citas={citas} actual={cita} />
      </form>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Volver
        </Button>
        <Button type="submit" form="editar-cita" disabled={!isDirty || isSubmitting}>
          {isSubmitting && <Loader2Icon className="animate-spin" />}
          Guardar cambios
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

function Cancelar({ cita, onClose }: { cita: CitaDetalle; onClose: () => void }) {
  const [enviando, setEnviando] = useState(false)

  async function confirmar() {
    setEnviando(true)
    try {
      await citasService.cancelar(cita.id)
      toast.success(`Cita de ${cita.cliente.nombres} cancelada. Las ${cita.hora} quedan libres.`)
      onClose()
    } catch (err) {
      avisarError(err, 'No se pudo cancelar la cita.')
      setEnviando(false)
    }
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>¿Cancelar esta cita?</DialogTitle>
        <DialogDescription>{resumen(cita)}</DialogDescription>
      </DialogHeader>
      <p className="text-sm">Su hora quedará libre y el paciente saldrá de la cola de Optometría. No se puede deshacer.</p>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Volver
        </Button>
        <Button variant="destructive" onClick={confirmar} disabled={enviando}>
          {enviando && <Loader2Icon className="animate-spin" />}
          Cancelar cita
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
