import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2Icon } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CamposCita } from '@/features/citas/CamposCita'
import { citaSchema, type CitaValues } from '@/features/citas/cita-schema'
import { useQuery } from '@/hooks/use-query'
import { formatFecha, nombreCompleto } from '@/lib/format'
import { citasService } from '@/services/citas.service'
import { ApiError, notifyDataChange } from '@/services/http'
import type { Cliente } from '@/types'

interface Props {
  cliente: Cliente
  onClose: () => void
  /** Cierra la atención actual; false si no se pudo */
  onAgendada: () => Promise<boolean>
}

/** Agenda la cita de control del paciente y luego cierra su atención actual. */
export function DialogoControl({ cliente, onClose, onAgendada }: Props) {
  const { data: citas } = useQuery(() => citasService.listar())
  const form = useForm<CitaValues>({ resolver: zodResolver(citaSchema), defaultValues: { fecha: '', hora: '', motivo: 'Control' } })
  // Si la cita se creó pero la atención no se cerró, reintentar no debe crear otra cita
  const [agendada, setAgendada] = useState<CitaValues | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function agendar(v: CitaValues) {
    setEnviando(true)
    try {
      await citasService.crear(cliente.id, v)
      toast.success(`Cita agendada para ${cliente.nombres}: ${formatFecha(v.fecha)} a las ${v.hora}.`)
      setAgendada(v)
      await onAgendada()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo agendar la cita.')
      // Otro equipo tomó ese turno: se recarga la agenda para quitarlo
      if (err instanceof ApiError && err.status === 409) notifyDataChange()
    } finally {
      setEnviando(false)
    }
  }

  async function reintentar() {
    setEnviando(true)
    await onAgendada()
    setEnviando(false)
  }

  return (
    <Dialog open onOpenChange={(o) => !o && !enviando && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Agendar cita de control</DialogTitle>
          <DialogDescription>{nombreCompleto(cliente)}</DialogDescription>
        </DialogHeader>
        {agendada ? (
          <p className="text-sm">
            La cita del {formatFecha(agendada.fecha)} a las {agendada.hora} ya quedó agendada. Falta cerrar la atención de hoy.
          </p>
        ) : (
          <form id="cita-control" onSubmit={form.handleSubmit(agendar)} noValidate className="space-y-5">
            <CamposCita form={form} clienteId={cliente.id} citas={citas} />
          </form>
        )}
        <p className="text-sm text-muted-foreground">Al terminar, la evaluación clínica de hoy se borra. Imprime antes lo que necesites.</p>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={enviando}>
            Volver
          </Button>
          {agendada ? (
            <Button type="button" onClick={reintentar} disabled={enviando}>
              {enviando && <Loader2Icon className="animate-spin" />}
              Cerrar atención
            </Button>
          ) : (
            <Button type="submit" form="cita-control" disabled={enviando || !citas}>
              {enviando && <Loader2Icon className="animate-spin" />}
              Agendar y terminar
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
