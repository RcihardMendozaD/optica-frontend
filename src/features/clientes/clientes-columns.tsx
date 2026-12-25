import type { ColumnDef } from '@tanstack/react-table'
import { HistoryIcon } from 'lucide-react'
import { SortableHeader } from '@/components/shared/DataTable'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatFecha, iniciales, nombreCompleto, orDash } from '@/lib/format'
import type { Cliente } from '@/types'

export function clientesColumns({ onHistorial }: { onHistorial: (c: Cliente) => void }): ColumnDef<Cliente>[] {
  return [
    {
      id: 'nombre',
      accessorFn: (c) => nombreCompleto(c),
      header: ({ column }) => <SortableHeader column={column} title="Paciente" />,
      cell: ({ row }) => (
        <div className="flex min-w-48 items-center gap-3">
          <Avatar className="size-8">
            <AvatarFallback className="text-xs">{iniciales(row.original)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">{nombreCompleto(row.original)}</div>
            <div className="text-xs text-muted-foreground">{row.original.correo ?? 'Sin correo'}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'documento',
      header: 'Documento',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Badge variant="outline">{row.original.tipoDocumento}</Badge>
          <span className="font-mono text-sm">{row.original.documento}</span>
        </div>
      ),
    },
    { accessorKey: 'numeroHistoria', header: ({ column }) => <SortableHeader column={column} title="N° HC" /> },
    { accessorKey: 'telefono', header: 'Teléfono' },
    { accessorKey: 'edad', header: 'Edad', cell: ({ row }) => (row.original.edad ? `${row.original.edad} años` : '—') },
    { accessorKey: 'ocupacion', header: 'Ocupación', cell: ({ row }) => orDash(row.original.ocupacion) },
    {
      accessorKey: 'fechaRegistro',
      header: ({ column }) => <SortableHeader column={column} title="Registro" />,
      cell: ({ row }) => formatFecha(row.original.fechaRegistro),
    },
    {
      id: 'acciones',
      header: () => <span className="sr-only">Acciones</span>,
      cell: ({ row }) => (
        <div className="text-right">
          <Button variant="outline" size="sm" onClick={() => onHistorial(row.original)}>
            <HistoryIcon /> Historial
          </Button>
        </div>
      ),
    },
  ]
}
