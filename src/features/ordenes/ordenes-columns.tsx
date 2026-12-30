import type { ColumnDef } from '@tanstack/react-table'
import { EllipsisVerticalIcon, PrinterIcon } from 'lucide-react'
import { SortableHeader } from '@/components/shared/DataTable'
import { PacienteInfo } from '@/components/shared/PacienteInfo'
import { ESTADO_ORDEN, EstadoOrdenBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/badge'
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
import { numeroOrden } from '@/services/ordenes.service'
import type { EstadoOrden, OrdenDetalle } from '@/types'

interface Acciones {
  onCambiarEstado: (orden: OrdenDetalle, estado: EstadoOrden) => void
  onImprimir: (orden: OrdenDetalle) => void
}

export function ordenesColumns({ onCambiarEstado, onImprimir }: Acciones): ColumnDef<OrdenDetalle>[] {
  return [
    {
      id: 'numero',
      accessorFn: (o) => numeroOrden(o.id),
      header: ({ column }) => <SortableHeader column={column} title="Orden" />,
      cell: ({ row, getValue }) => (
        <div>
          <div className="font-mono text-sm">{getValue<string>()}</div>
          <div className="text-xs text-muted-foreground">{formatFecha(row.original.fecha)}</div>
        </div>
      ),
    },
    {
      id: 'paciente',
      accessorFn: (o) => textoPaciente(o.cliente),
      header: ({ column }) => <SortableHeader column={column} title="Paciente" />,
      cell: ({ row }) => <PacienteInfo cliente={row.original.cliente} className="min-w-52" />,
    },
    {
      id: 'lentes',
      accessorFn: (o) => `${o.tipoLente} ${o.material} ${o.montura} ${o.modeloMontura ?? ''}`,
      header: 'Pedido',
      cell: ({ row: { original: o } }) => (
        <div className="min-w-56 text-xs whitespace-normal text-muted-foreground">
          <p className="text-sm text-foreground">
            {o.tipoLente} · {o.material}
          </p>
          <p>{o.tratamientos.join(', ') || 'Sin tratamientos'}</p>
          <p>
            Montura: {o.montura}
            {o.modeloMontura && ` · ${o.modeloMontura}`}
          </p>
          {o.alturaPupilar && <p>Altura de pupila: {o.alturaPupilar}</p>}
          {o.observaciones && <p className="text-foreground">Obs.: {o.observaciones}</p>}
        </div>
      ),
    },
    {
      id: 'productos',
      accessorFn: (o) => o.productos.map((p) => p.descripcion).join(' '),
      header: 'Vendido',
      cell: ({ row: { original: o } }) => (
        <ul className="min-w-40 text-xs whitespace-normal text-muted-foreground">
          {o.productos.map((p) => (
            <li key={p.codigo}>
              {p.cantidad} × {p.descripcion}
            </li>
          ))}
        </ul>
      ),
    },
    {
      accessorKey: 'estado',
      header: 'Estado',
      cell: ({ row: { original: o } }) => (
        <div className="flex flex-col items-start gap-1">
          <EstadoOrdenBadge estado={o.estado} />
          {o.ventaAnulada && <Badge variant="destructive">Venta anulada</Badge>}
        </div>
      ),
    },
    {
      id: 'acciones',
      header: () => <span className="sr-only">Acciones</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={`Acciones de la orden ${numeroOrden(row.original.id)}`}>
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
