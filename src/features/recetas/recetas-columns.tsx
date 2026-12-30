import type { ColumnDef } from '@tanstack/react-table'
import { PrinterIcon } from 'lucide-react'
import { SortableHeader } from '@/components/shared/DataTable'
import { PacienteInfo } from '@/components/shared/PacienteInfo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatFecha, textoPaciente, orDash } from '@/lib/format'
import type { MedidaOjo, RecetaDetalle } from '@/types'

const medida = (o: MedidaOjo) => `${orDash(o.esfera)} / ${orDash(o.cilindro)} × ${orDash(o.eje)}`

export function recetasColumns({ onImprimir }: { onImprimir: (r: RecetaDetalle) => void }): ColumnDef<RecetaDetalle>[] {
  return [
    {
      accessorKey: 'fecha',
      header: ({ column }) => <SortableHeader column={column} title="Fecha" />,
      cell: ({ row }) => formatFecha(row.original.fecha),
    },
    {
      id: 'paciente',
      accessorFn: (r) => textoPaciente(r.cliente),
      header: ({ column }) => <SortableHeader column={column} title="Paciente" />,
      cell: ({ row }) => <PacienteInfo cliente={row.original.cliente} className="min-w-52" />,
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
