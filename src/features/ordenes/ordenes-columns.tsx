import type { ColumnDef } from '@tanstack/react-table'
import { EllipsisVerticalIcon, PrinterIcon } from 'lucide-react'
import { SortableHeader } from '@/components/shared/DataTable'
import { PacienteInfo } from '@/components/shared/PacienteInfo'
import { ESTADO_ORDEN, EstadoOrdenBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatFecha, textoPaciente } from '@/lib/format'
import type { EstadoOrden, OrdenDetalle } from '@/types'

interface Acciones {
  onCambiarEstado: (orden: OrdenDetalle, estado: EstadoOrden) => void
  onImprimir: (orden: OrdenDetalle) => void
}

export function ordenesColumns({ onCambiarEstado, onImprimir }: Acciones): ColumnDef<OrdenDetalle>[] {
  return [
    {
      accessorKey: 'id',
      header: ({ column }) => <SortableHeader column={column} title="Orden" />,
      cell: ({ row }) => <span className="font-mono text-sm">{row.original.id}</span>,
    },
    {
      id: 'paciente',
      accessorFn: (o) => textoPaciente(o.cliente),
      header: ({ column }) => <SortableHeader column={column} title="Paciente" />,
      cell: ({ row }) => <PacienteInfo cliente={row.original.cliente} className="min-w-52" />,
    },
    {
      accessorKey: 'fecha',
      header: ({ column }) => <SortableHeader column={column} title="Fecha" />,
      cell: ({ row }) => formatFecha(row.original.fecha),
    },
    {
      id: 'lente',
      accessorFn: (o) => `${o.tipoLente} ${o.material}`,
      header: 'Lentes',
      cell: ({ row }) => (
        <div className="min-w-40">
          <div>{row.original.tipoLente}</div>
          <div className="text-xs text-muted-foreground">
            {row.original.material} · {row.original.tratamientos.join(', ') || 'Sin tratamientos'}
          </div>
        </div>
      ),
    },
    {
      id: 'montura',
      accessorFn: (o) => `${o.montura} ${o.modeloMontura ?? ''}`,
      header: 'Montura',
      cell: ({ row }) => (
        <div>
          <div>{row.original.montura}</div>
          <div className="text-xs text-muted-foreground">{row.original.modeloMontura ?? '—'}</div>
        </div>
      ),
    },
    { accessorKey: 'estado', header: 'Estado', cell: ({ row }) => <EstadoOrdenBadge estado={row.original.estado} /> },
    {
      id: 'acciones',
      header: () => <span className="sr-only">Acciones</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={`Acciones de la orden ${row.original.id}`}>
                <EllipsisVerticalIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onSelect={() => onImprimir(row.original)}>
                <PrinterIcon /> Imprimir orden
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Cambiar estado</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={row.original.estado} onValueChange={(v) => onCambiarEstado(row.original, v as EstadoOrden)}>
                {(Object.keys(ESTADO_ORDEN) as EstadoOrden[]).map((e) => (
                  <DropdownMenuRadioItem key={e} value={e}>
                    {ESTADO_ORDEN[e][0]}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ]
}
