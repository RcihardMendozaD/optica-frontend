import type { ColumnDef } from '@tanstack/react-table'
import { SortableHeader } from '@/components/shared/DataTable'
import { PacienteInfo } from '@/components/shared/PacienteInfo'
import { EstadoCitaBadge, ResultadoOpticaBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { formatFecha, nombreCompleto, textoPaciente } from '@/lib/format'
import type { CitaDetalle } from '@/types'

export function citasColumns(onVer: (cita: CitaDetalle) => void): ColumnDef<CitaDetalle>[] {
  return [
    {
      id: 'paciente',
      accessorFn: (c) => textoPaciente(c.cliente),
      header: ({ column }) => <SortableHeader column={column} title="Paciente" />,
      cell: ({ row }) => <PacienteInfo cliente={row.original.cliente} className="min-w-52" />,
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
        <div className="flex justify-end">
          <Button variant="outline" size="sm" aria-label={`Ver la cita de ${nombreCompleto(row.original.cliente)}`} onClick={() => onVer(row.original)}>
            Ver
          </Button>
        </div>
      ),
    },
  ]
}
