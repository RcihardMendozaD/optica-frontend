import type { ColumnDef } from '@tanstack/react-table'
import { SortableHeader } from '@/components/shared/DataTable'
import { Badge } from '@/components/ui/badge'
import { formatFecha, formatMoneda, nombreCompleto } from '@/lib/format'
import type { VentaDetalle } from '@/types'

export const ventasColumns: ColumnDef<VentaDetalle>[] = [
  {
    accessorKey: 'id',
    header: ({ column }) => <SortableHeader column={column} title="Venta" />,
    cell: ({ row }) => <span className="font-mono text-sm">{row.original.id}</span>,
  },
  {
    accessorKey: 'fecha',
    header: ({ column }) => <SortableHeader column={column} title="Fecha" />,
    cell: ({ row }) => formatFecha(row.original.fecha),
  },
  {
    id: 'cliente',
    accessorFn: (v) => nombreCompleto(v.cliente),
    header: ({ column }) => <SortableHeader column={column} title="Cliente" />,
    cell: ({ getValue }) => <span className="font-medium">{getValue<string>()}</span>,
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
  {
    accessorKey: 'ordenId',
    header: 'Orden',
    cell: ({ row }) => (row.original.ordenId ? <span className="font-mono text-xs">{row.original.ordenId}</span> : '—'),
  },
  { accessorKey: 'metodoPago', header: 'Pago', cell: ({ row }) => <Badge variant="outline">{row.original.metodoPago}</Badge> },
  {
    accessorKey: 'total',
    header: ({ column }) => <SortableHeader column={column} title="Total" className="ml-auto" />,
    cell: ({ row }) => <div className="text-right font-semibold tabular-nums">{formatMoneda(row.original.total)}</div>,
  },
]
