import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { EstadoCita, EstadoComprobante, EstadoOrden, ResultadoOptica } from '@/types'

const tono = {
  info: 'border-primary/20 bg-primary/10 text-primary',
  warning: 'border-warning/30 bg-warning/15 text-[color-mix(in_oklch,var(--warning),black_35%)] dark:text-warning',
  success: 'border-success/30 bg-success/10 text-success',
  neutral: 'border-border bg-muted text-muted-foreground',
  danger: 'border-destructive/20 bg-destructive/10 text-destructive',
} as const

const ESTADO_CITA: Record<EstadoCita, [string, keyof typeof tono]> = {
  optometria: ['En Optometría', 'info'],
  oftalmologia: ['En Oftalmología', 'warning'],
  optica: ['En Óptica', 'info'],
  control: ['Cita control', 'neutral'],
  alta: ['Alta médica', 'success'],
  finalizado: ['Finalizado', 'neutral'],
  cancelada: ['Cancelada', 'danger'],
}

export function EstadoCitaBadge({ estado }: { estado: EstadoCita }) {
  const [label, t] = ESTADO_CITA[estado]
  return (
    <Badge variant="outline" className={cn(tono[t])}>
      {label}
    </Badge>
  )
}

export function ResultadoOpticaBadge({ resultado }: { resultado?: ResultadoOptica }) {
  if (!resultado) return null
  return resultado === 'COMPRO' ? (
    <Badge variant="outline" className={cn('font-semibold', tono.success)}>COMPRÓ</Badge>
  ) : (
    <Badge variant="outline" className={cn('font-semibold', tono.danger)}>NO COMPRÓ</Badge>
  )
}

export const ESTADO_ORDEN: Record<EstadoOrden, [string, keyof typeof tono]> = {
  pendiente: ['Pendiente', 'warning'],
  en_laboratorio: ['En laboratorio', 'info'],
  lista: ['Lista para entrega', 'success'],
  entregada: ['Entregada', 'neutral'],
}

export function EstadoOrdenBadge({ estado }: { estado: EstadoOrden }) {
  const [label, t] = ESTADO_ORDEN[estado]
  return (
    <Badge variant="outline" className={cn(tono[t])}>
      {label}
    </Badge>
  )
}

const ESTADO_COMPROBANTE: Record<EstadoComprobante, [string, keyof typeof tono]> = {
  pendiente: ['Por confirmar', 'warning'],
  error: ['No enviado', 'danger'],
  emitido: ['Emitido', 'info'],
  aceptado: ['Aceptado', 'success'],
  rechazado: ['Rechazado', 'danger'],
  anulando: ['Anulándose', 'warning'],
  anulado: ['Anulado', 'neutral'],
}

export function EstadoComprobanteBadge({ estado }: { estado: EstadoComprobante }) {
  const [label, t] = ESTADO_COMPROBANTE[estado]
  return (
    <Badge variant="outline" className={tono[t]}>
      {label}
    </Badge>
  )
}

export function StockBadge({ stock, minimo }: { stock: number; minimo: number }) {
  if (stock === 0) return <Badge variant="outline" className={tono.danger}>Agotado</Badge>
  if (stock <= minimo) return <Badge variant="outline" className={tono.warning}>Stock bajo</Badge>
  return <Badge variant="outline" className={tono.success}>Disponible</Badge>
}
