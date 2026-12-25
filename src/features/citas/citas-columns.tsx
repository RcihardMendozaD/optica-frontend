import type { ColumnDef } from '@tanstack/react-table'
import { HistoryIcon } from 'lucide-react'
import { SortableHeader } from '@/components/shared/DataTable'
import { EstadoCitaBadge, ResultadoOpticaBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { formatFecha, nombreCompleto } from '@/lib/format'
import type { CitaDetalle, Cliente } from '@/types'

export function citasColumns({ onHistorial }: { onHistorial: (c: Cliente) => void }): ColumnDef<CitaDetalle>[] {
  return [
    {
      id: 'paciente',
      accessorFn: (c) => `${nombreCompleto(c.cliente)} ${c.cliente.documento}`,
      header: ({ column }) => <SortableHeader column={column} title="Paciente" />,
      cell: ({ row }) => (
        <div className="min-w-40">
          <div className="font-medium">{nombreCompleto(row.original.cliente)}</div>
          <div className="font-mono text-xs text-muted-foreground">{row.original.cliente.documento}</div>
        </div>
      ),
    },
    {
      id: 'fecha',
      // Ordena por fecha y hora; el motivo se incluye para la búsqueda
      accessorFn: (c) => `${c.fecha} ${c.hora} ${c.motivo}`,
      header: ({ column }) => <SortableHeader column={column} title="Cita" />,
      cell: ({ row }) => (
        <div className="whitespace-nowrap">
          <div className="tabular-nums">
            {formatFecha(row.original.fecha)} · {row.original.hora}
          </div>
          <div className="text-xs text-muted-foreground">{row.original.motivo}</div>
        </div>
      ),
    },
    {
      accessorKey: 'estado',
      header: 'Estado',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          <EstadoCitaBadge estado={row.original.estado} />
          <ResultadoOpticaBadge resultado={row.original.resultadoOptica} />
        </div>
      ),
    },
    {
      id: 'acciones',
      header: () => <span className="sr-only">Acciones</span>,
      cell: ({ row }) => (
        <div className="text-right">
          <Button variant="outline" size="sm" onClick={() => onHistorial(row.original.cliente)}>
            <HistoryIcon /> Historial
          </Button>
        </div>
      ),
    },
  ]
}
