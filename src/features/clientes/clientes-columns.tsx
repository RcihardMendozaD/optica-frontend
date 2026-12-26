import type { ColumnDef } from '@tanstack/react-table'
import { HistoryIcon } from 'lucide-react'
import { Link } from 'react-router'
import { SortableHeader } from '@/components/shared/DataTable'
import { PacienteInfo } from '@/components/shared/PacienteInfo'
import { Button } from '@/components/ui/button'
import { formatEdad, formatFecha, orDash, textoPaciente } from '@/lib/format'
import type { Cliente } from '@/types'

export const clientesColumns: ColumnDef<Cliente>[] = [
  {
    id: 'nombre',
    accessorFn: textoPaciente,
    header: ({ column }) => <SortableHeader column={column} title="Paciente" />,
    cell: ({ row }) => <PacienteInfo cliente={row.original} className="min-w-52" />,
  },
  { accessorKey: 'numeroHistoria', header: ({ column }) => <SortableHeader column={column} title="N° HC" /> },
  {
    id: 'contacto',
    accessorFn: (c) => `${c.telefono} ${c.correo ?? ''}`,
    header: 'Contacto',
    cell: ({ row }) => (
      <div>
        <div>{row.original.telefono}</div>
        <div className="text-xs text-muted-foreground">{row.original.correo ?? 'Sin correo'}</div>
      </div>
    ),
  },
  { accessorKey: 'edad', header: 'Edad', cell: ({ row }) => formatEdad(row.original.edad) },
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
        <Button asChild variant="outline" size="sm">
          <Link to={`/clientes/${row.original.id}`}>
            <HistoryIcon /> Ver historia
          </Link>
        </Button>
      </div>
    ),
  },
]
