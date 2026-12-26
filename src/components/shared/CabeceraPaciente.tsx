import { HistoryIcon } from 'lucide-react'
import { useState } from 'react'
import { EstadoCitaBadge, ResultadoOpticaBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { HistorialDialog } from '@/features/clientes/HistorialDialog'
import { formatEdad, formatFecha, nombreCompleto } from '@/lib/format'
import type { CitaDetalle, Cliente } from '@/types'

/** Encabezado de la ficha que se atiende en Optometría, Oftalmología y Óptica. */
export function CabeceraPaciente({ cita }: { cita: CitaDetalle }) {
  const [historial, setHistorial] = useState<Cliente | null>(null)
  const { cliente } = cita
  return (
    <CardHeader className="border-b">
      <CardTitle className="text-lg">{nombreCompleto(cliente)}</CardTitle>
      <CardDescription>
        {cliente.tipoDocumento} {cliente.documento} · Edad: {formatEdad(cliente.edad)} · Tel.: {cliente.telefono} · Cita: {formatFecha(cita.fecha)} {cita.hora}
      </CardDescription>
      <CardAction className="flex flex-col-reverse items-end gap-2 sm:flex-row sm:items-center">
        <Button type="button" variant="outline" size="sm" onClick={() => setHistorial(cliente)}>
          <HistoryIcon /> Ver historial
        </Button>
        {cita.resultadoOptica ? <ResultadoOpticaBadge resultado={cita.resultadoOptica} /> : <EstadoCitaBadge estado={cita.estado} />}
      </CardAction>
      <HistorialDialog cliente={historial} onOpenChange={(o) => !o && setHistorial(null)} />
    </CardHeader>
  )
}
