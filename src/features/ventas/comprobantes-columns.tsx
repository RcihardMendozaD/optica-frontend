import type { ColumnDef } from '@tanstack/react-table'
import { EyeIcon } from 'lucide-react'
import { SortableHeader } from '@/components/shared/DataTable'
import { EstadoComprobanteBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { formatFecha, formatMoneda } from '@/lib/format'
import type { Comprobante, TipoComprobante } from '@/types'

export const NOMBRE_TIPO: Record<TipoComprobante, string> = {
  factura: 'Factura',
  boleta: 'Boleta',
  nota_credito: 'Nota de crédito',
  nota_debito: 'Nota de débito',
}

export const comprobantesColumns = (onVer: (id: string) => void): ColumnDef<Comprobante>[] => [
  {
    id: 'numero',
    accessorFn: (c) => `${NOMBRE_TIPO[c.tipo]} ${c.numero}`,
    header: ({ column }) => <SortableHeader column={column} title="Comprobante" />,
    cell: ({ row: { original: c } }) => (
      <div>
        <div className="font-mono text-sm">{c.numero}</div>
        <div className="text-xs text-muted-foreground">
          {NOMBRE_TIPO[c.tipo]}
          {c.referencia && ` de ${c.referencia.numero}`}
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'fechaEmision',
    header: ({ column }) => <SortableHeader column={column} title="Emisión" />,
    cell: ({ row }) => formatFecha(row.original.fechaEmision),
  },
  {
    id: 'cliente',
    accessorFn: (c) => `${c.cliente.denominacion} ${c.cliente.documento}`,
    header: ({ column }) => <SortableHeader column={column} title="Cliente" />,
    cell: ({ row: { original: c } }) => (
      <div className="min-w-44">
        <div className="text-sm font-medium">{c.cliente.denominacion}</div>
        {c.cliente.documento !== '-' && (
          <div className="text-xs text-muted-foreground">
            {c.cliente.tipoDocumento} {c.cliente.documento}
          </div>
        )}
      </div>
    ),
  },
  { accessorKey: 'estado', header: 'Estado', cell: ({ row }) => <EstadoComprobanteBadge estado={row.original.estado} /> },
  {
    id: 'total',
    accessorFn: (c) => (c.tipo === 'nota_credito' ? -c.totales.total : c.totales.total),
    header: ({ column }) => <SortableHeader column={column} title="Total" className="ml-auto" />,
    cell: ({ getValue }) => <div className="text-right font-semibold tabular-nums">{formatMoneda(getValue<number>())}</div>,
  },
  {
    id: 'acciones',
    header: () => <span className="sr-only">Acciones</span>,
    cell: ({ row: { original: c } }) => (
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={() => onVer(c.id)} aria-label={`Ver ${c.numero}`}>
          <EyeIcon /> Ver
        </Button>
      </div>
    ),
  },
]
