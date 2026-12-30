import { ArrowRightIcon, BellRingIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAuth } from '@/features/auth/auth-context'
import { aMinutos, DURACION_MIN, minutosAhora } from '@/features/citas/horario'
import { hoy, nombreCompleto } from '@/lib/format'
import type { CitaDetalle, EstadoCita } from '@/types'

/** A dónde debe pasar según el paso en que está; en los demás estados ya no espera atención. */
const DESTINO: Partial<Record<EstadoCita, string>> = {
  optometria: 'Optometría',
  oftalmologia: 'Oftalmología',
  optica: 'Óptica',
}

/** Incluye la hora: si la cita se mueve, vuelve a avisar. */
const claveDe = (c: CitaDetalle) => `${c.id}@${c.fecha} ${c.hora}`

function leerVistas(storageKey: string): string[] {
  try {
    const vistas: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(vistas) ? vistas : []
  } catch {
    return []
  }
}

/**
 * Aviso en cualquier pantalla cuando empieza el turno de una cita. Se muestra una vez
 * por usuario en cada navegador, y solo durante los 20 minutos del turno.
 */
export function AlertaCita({ citas }: { citas?: CitaDetalle[] }) {
  const { usuario } = useAuth()
  const storageKey = `lumed_citas_avisadas:${usuario?.usuario}`
  const [vistas, setVistas] = useState(() => leerVistas(storageKey))
  const [ahora, setAhora] = useState(minutosAhora)
  const contenido = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const id = setInterval(() => setAhora(minutosAhora()), 5_000)
    return () => clearInterval(id)
  }, [])

  const pendientes = (citas ?? [])
    .filter((c) => {
      const inicio = aMinutos(c.hora)
      return c.fecha === hoy() && DESTINO[c.estado] && inicio <= ahora && ahora < inicio + DURACION_MIN && !vistas.includes(claveDe(c))
    })
    .sort((a, b) => a.hora.localeCompare(b.hora))

  function entendido() {
    // Solo se recuerdan las de hoy, para que la lista no crezca
    const deHoy = leerVistas(storageKey).filter((v) => v.includes(`@${hoy()} `))
    const nuevas = [...new Set([...deHoy, ...vistas, ...pendientes.map(claveDe)])]
    localStorage.setItem(storageKey, JSON.stringify(nuevas))
    setVistas(nuevas)
  }

  return (
    <Dialog open={pendientes.length > 0}>
      <DialogContent
        ref={contenido}
        role="alertdialog"
        showCloseButton={false}
        className="sm:max-w-md"
        // El foco va a la ventana y no al botón: quien esté escribiendo no la cierra sin leerla
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          contenido.current?.focus()
        }}
      >
        <DialogHeader className="items-center text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <BellRingIcon className="size-6" />
          </div>
          <DialogTitle className="text-lg">{pendientes.length > 1 ? 'Es hora de estas citas' : 'Es hora de una cita'}</DialogTitle>
          <DialogDescription>Avisa al paciente que ya puede pasar.</DialogDescription>
        </DialogHeader>
        <ul className="space-y-3">
          {pendientes.map((c) => (
            <li key={c.id} className="flex items-center gap-4 rounded-xl border bg-muted/40 p-4">
              <time className="text-2xl font-semibold tabular-nums">{c.hora}</time>
              <div className="min-w-0 flex-1 border-l pl-4">
                <p className="font-medium break-words">{nombreCompleto(c.cliente)}</p>
                <p className="text-xs text-muted-foreground">
                  {c.motivo} · {c.cliente.tipoDocumento} {c.cliente.documento}
                </p>
                <p className="mt-2 flex items-center gap-1.5 font-semibold text-primary">
                  <ArrowRightIcon className="size-4" /> Pasa a {DESTINO[c.estado]}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <DialogFooter>
          <Button size="lg" className="w-full" onClick={entendido}>
            Entendido
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
