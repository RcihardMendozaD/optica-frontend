import type { ColumnDef } from '@tanstack/react-table'
import { SortableHeader } from '@/components/shared/DataTable'
import { PacienteInfo } from '@/components/shared/PacienteInfo'
import { EstadoCitaBadge } from '@/components/shared/StatusBadge'
import { indicacion } from '@/features/medicamentos/medicamento-utils'
import { formatFecha, textoPaciente } from '@/lib/format'
import type { CitaDetalle } from '@/types'

/** Una fila por receta de medicamentos de Oftalmología */
export const medicamentosColumns: ColumnDef<CitaDetalle>[] = [
  {
    accessorKey: 'fecha',
    header: ({ column }) => <SortableHeader column={column} title="Fecha" />,
    cell: ({ row }) => formatFecha(row.original.fecha),
  },
  {
    id: 'paciente',
    accessorFn: (c) => textoPaciente(c.cliente),
    header: ({ column }) => <SortableHeader column={column} title="Paciente" />,
    cell: ({ row }) => <PacienteInfo cliente={row.original.cliente} className="min-w-52" />,
  },
  {
    id: 'medicamentos',
    accessorFn: (c) => c.medicamentos?.map((m) => m.nombre).join(' '),
    header: 'Medicamentos recetados',
    cell: ({ row }) => (
      <ul className="min-w-72 space-y-1 whitespace-normal">
        {row.original.medicamentos?.map((m) => (
          <li key={m.productoId}>
            {m.nombre} <span className="text-muted-foreground">· {indicacion(m)}</span>
          </li>
        ))}
      </ul>
    ),
  },
  { accessorKey: 'estado', header: 'Atención', cell: ({ row }) => <EstadoCitaBadge estado={row.original.estado} /> },
]
