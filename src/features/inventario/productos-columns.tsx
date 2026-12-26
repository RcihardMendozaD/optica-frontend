import type { ColumnDef } from '@tanstack/react-table'
import { EllipsisVerticalIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { SortableHeader } from '@/components/shared/DataTable'
import { StockBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { AccionProducto } from '@/features/inventario/DialogoProducto'
import { formatMoneda } from '@/lib/format'
import type { Producto } from '@/types'

export const productosColumns = (onAccion: (accion: AccionProducto) => void): ColumnDef<Producto>[] => [
  {
    accessorKey: 'codigo',
    header: ({ column }) => <SortableHeader column={column} title="Código" />,
    cell: ({ row }) => <span className="font-mono text-sm">{row.original.codigo}</span>,
  },
  {
    id: 'nombre',
    // Incluye la marca para que el buscador también la encuentre
    accessorFn: (p) => `${p.nombre} ${p.marca}`,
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
  {
    id: 'acciones',
    header: () => <span className="sr-only">Acciones</span>,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={`Acciones de ${row.original.nombre}`}>
              <EllipsisVerticalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onSelect={() => onAccion({ tipo: 'editar', producto: row.original })}>
              <PencilIcon /> Editar producto
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onSelect={() => onAccion({ tipo: 'eliminar', producto: row.original })}>
              <Trash2Icon /> Eliminar producto
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    ),
  },
]
