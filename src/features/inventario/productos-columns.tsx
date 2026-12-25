import type { ColumnDef } from '@tanstack/react-table'
import { SortableHeader } from '@/components/shared/DataTable'
import { StockBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { formatMoneda } from '@/lib/format'
import type { Producto } from '@/types'

export const productosColumns: ColumnDef<Producto>[] = [
  {
    accessorKey: 'codigo',
    header: ({ column }) => <SortableHeader column={column} title="Código" />,
    cell: ({ row }) => <span className="font-mono text-sm">{row.original.codigo}</span>,
  },
  {
    accessorKey: 'nombre',
    header: ({ column }) => <SortableHeader column={column} title="Producto" />,
    cell: ({ row }) => (
      <div className="min-w-48">
        <div className="font-medium">{row.original.nombre}</div>
        <div className="text-xs text-muted-foreground">{row.original.marca}</div>
      </div>
    ),
  },
  { accessorKey: 'categoria', header: 'Categoría', cell: ({ row }) => <Badge variant="secondary">{row.original.categoria}</Badge> },
  {
    accessorKey: 'precio',
    header: ({ column }) => <SortableHeader column={column} title="Precio" />,
    cell: ({ row }) => <span className="tabular-nums">{formatMoneda(row.original.precio)}</span>,
  },
  {
    accessorKey: 'stock',
    header: ({ column }) => <SortableHeader column={column} title="Stock" />,
    cell: ({ row }) => (
      <span className="tabular-nums">
        {row.original.stock} <span className="text-xs text-muted-foreground">/ mín. {row.original.stockMinimo}</span>
      </span>
    ),
  },
  {
    id: 'disponibilidad',
    header: 'Disponibilidad',
    cell: ({ row }) => <StockBadge stock={row.original.stock} minimo={row.original.stockMinimo} />,
  },
]
