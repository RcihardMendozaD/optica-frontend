import type { ColumnDef } from '@tanstack/react-table'
import { PrinterIcon } from 'lucide-react'
import { SortableHeader } from '@/components/shared/DataTable'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatFecha, nombreCompleto, orDash } from '@/lib/format'
import type { MedidaOjo, RecetaDetalle } from '@/types'

const medida = (o: MedidaOjo) => `${orDash(o.esfera)} / ${orDash(o.cilindro)} × ${orDash(o.eje)}${o.adicion ? ` · ADD ${o.adicion}` : ''}`

export function recetasColumns({ onImprimir }: { onImprimir: (r: RecetaDetalle) => void }): ColumnDef<RecetaDetalle>[] {
  return [
    {
      accessorKey: 'fecha',
      header: ({ column }) => <SortableHeader column={column} title="Fecha" />,
      cell: ({ row }) => formatFecha(row.original.fecha),
    },
    {
      id: 'paciente',
      accessorFn: (r) => `${nombreCompleto(r.cliente)} ${r.cliente.documento}`,
      header: ({ column }) => <SortableHeader column={column} title="Paciente" />,
      cell: ({ row }) => (
        <div className="min-w-40">
          <div className="font-medium">{nombreCompleto(row.original.cliente)}</div>
          <div className="font-mono text-xs text-muted-foreground">{row.original.cliente.documento}</div>
        </div>
      ),
    },
    {
      id: 'od',
      header: 'OD (esf / cil × eje)',
      cell: ({ row }) => <span className="whitespace-nowrap tabular-nums">{medida(row.original.od)}</span>,
    },
    {
      id: 'oi',
      header: 'OI (esf / cil × eje)',
      cell: ({ row }) => <span className="whitespace-nowrap tabular-nums">{medida(row.original.oi)}</span>,
    },
    { accessorKey: 'distanciaPupilar', header: 'DIP', cell: ({ row }) => orDash(row.original.distanciaPupilar) },
    {
      accessorKey: 'optometrista',
      header: 'Optometrista',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          {row.original.optometrista}
          {row.original.borrador && <Badge variant="outline">Borrador</Badge>}
        </div>
      ),
    },
    {
      id: 'acciones',
      header: () => <span className="sr-only">Acciones</span>,
      cell: ({ row }) => (
        <div className="text-right">
          <Button variant="outline" size="sm" onClick={() => onImprimir(row.original)}>
            <PrinterIcon /> Ficha A5
          </Button>
        </div>
      ),
    },
  ]
}
