import type { ColumnDef } from '@tanstack/react-table'
import { EyeIcon, ReceiptTextIcon } from 'lucide-react'
import { SortableHeader } from '@/components/shared/DataTable'
import { PacienteInfo } from '@/components/shared/PacienteInfo'
import { EstadoComprobanteBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { VentaPorEmitir } from '@/features/ventas/DialogoEmitir'
import { formatFecha, formatMoneda, textoPaciente } from '@/lib/format'
import type { Venta } from '@/types'

interface Acciones {
  onVer: (comprobanteId: string) => void
  onEmitir: (venta: VentaPorEmitir) => void
}

export const ventasColumns = ({ onVer, onEmitir }: Acciones): ColumnDef<Venta>[] => [
  {
    id: 'numero',
    accessorFn: (v) => `VEN-${v.id.padStart(4, '0')}`,
    header: ({ column }) => <SortableHeader column={column} title="Venta" />,
    cell: ({ row, getValue }) => (
      <div>
        <div className="font-mono text-sm">{getValue<string>()}</div>
        <div className="text-xs text-muted-foreground">{formatFecha(row.original.fecha)}</div>
      </div>
    ),
  },
  {
    id: 'cliente',
    accessorFn: (v) => `${v.cliente ? textoPaciente(v.cliente) : ''} ${v.comprobante?.cliente ?? ''} ${v.comprobante?.documento ?? ''}`,
    header: ({ column }) => <SortableHeader column={column} title="Cliente" />,
    cell: ({ row: { original: v } }) =>
      v.cliente ? <PacienteInfo cliente={v.cliente} className="min-w-52" /> : <span className="text-sm font-medium">{v.comprobante?.cliente ?? 'Clientes varios'}</span>,
  },
  {
    id: 'detalle',
    accessorFn: (v) => v.items.map((i) => i.descripcion).join(' '),
    header: 'Detalle',
    cell: ({ row }) => (
      <ul className="min-w-48 text-xs text-muted-foreground">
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
    id: 'comprobante',
    accessorFn: (v) => v.comprobante?.numero ?? '',
    header: 'Comprobante',
    cell: ({ row: { original: v } }) =>
      v.comprobante ? (
        <div className="space-y-1">
          <div className="font-mono text-sm">{v.comprobante.numero}</div>
          <EstadoComprobanteBadge estado={v.comprobante.estado} />
        </div>
      ) : (
        <span className="text-xs text-muted-foreground">Sin comprobante</span>
      ),
  },
  {
    accessorKey: 'totalNeto',
    header: ({ column }) => <SortableHeader column={column} title="Total" className="ml-auto" />,
    cell: ({ row: { original: v } }) => (
      <div className="text-right tabular-nums">
        <div className="font-semibold">{formatMoneda(v.totalNeto)}</div>
        {v.estado === 'anulada' ? (
          <div className="text-xs text-destructive">Anulada</div>
        ) : (
          v.totalNeto !== v.total && <div className="text-xs text-muted-foreground line-through">{formatMoneda(v.total)}</div>
        )}
      </div>
    ),
  },
  {
    id: 'acciones',
    header: () => <span className="sr-only">Acciones</span>,
    cell: ({ row: { original: v } }) => (
      <div className="flex justify-end gap-2">
        {v.porFacturar && (
          <Button size="sm" onClick={() => onEmitir(v)}>
            <ReceiptTextIcon /> Emitir
          </Button>
        )}
        {v.comprobante && (
          <Button variant="outline" size="sm" onClick={() => onVer(v.comprobante!.id)} aria-label={`Ver ${v.comprobante.numero}`}>
            <EyeIcon /> Ver
          </Button>
        )}
      </div>
    ),
  },
]
