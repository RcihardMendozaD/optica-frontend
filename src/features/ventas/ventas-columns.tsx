import type { ColumnDef } from '@tanstack/react-table'
import { SortableHeader } from '@/components/shared/DataTable'
import { PacienteInfo } from '@/components/shared/PacienteInfo'
import { Badge } from '@/components/ui/badge'
import { formatFecha, formatMoneda, textoPaciente } from '@/lib/format'
import type { Venta } from '@/types'

export const ventasColumns: ColumnDef<Venta>[] = [
  {
    id: 'numero',
    accessorFn: (v) => `VEN-${v.id.padStart(4, '0')}`,
    header: ({ column }) => <SortableHeader column={column} title="Venta" />,
    cell: ({ getValue }) => <span className="font-mono text-sm">{getValue<string>()}</span>,
  },
  {
    accessorKey: 'fecha',
    header: ({ column }) => <SortableHeader column={column} title="Fecha" />,
    cell: ({ row }) => formatFecha(row.original.fecha),
  },
  {
    id: 'cliente',
    accessorFn: (v) => textoPaciente(v.cliente),
    header: ({ column }) => <SortableHeader column={column} title="Paciente" />,
    cell: ({ row }) => <PacienteInfo cliente={row.original.cliente} className="min-w-52" />,
  },
  {
    id: 'detalle',
    accessorFn: (v) => v.items.map((i) => i.descripcion).join(' '),
    header: 'Detalle',
    cell: ({ row }) => (
      <ul className="min-w-56 text-xs text-muted-foreground">
        {row.original.items.map((i) => (
          <li key={i.productoId}>
            {i.cantidad} × {i.descripcion}
          </li>
        ))}
      </ul>
    ),
  },
  { accessorKey: 'metodoPago', header: 'Pago', cell: ({ row }) => <Badge variant="outline">{row.original.metodoPago}</Badge> },
  {
    accessorKey: 'total',
    header: ({ column }) => <SortableHeader column={column} title="Total" className="ml-auto" />,
    cell: ({ row }) => <div className="text-right font-semibold tabular-nums">{formatMoneda(row.original.total)}</div>,
  },
]
