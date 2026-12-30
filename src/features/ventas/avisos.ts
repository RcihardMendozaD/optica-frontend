import { toast } from 'sonner'
import { ApiError } from '@/services/http'
import type { Comprobante } from '@/types'

interface DetalleNubefact {
  origen: 'nubefact'
  codigo: number | null
  sugerencia: string
}

const esNubefact = (d: unknown): d is DetalleNubefact => typeof d === 'object' && d !== null && (d as DetalleNubefact).origen === 'nubefact'

/** Muestra el error; si viene de NubeFacT, con su código y qué hacer, y queda en pantalla hasta cerrarlo. */
export function avisarError(err: unknown, texto: string) {
  if (err instanceof ApiError && esNubefact(err.detail)) {
    const { codigo, sugerencia } = err.detail
    const partes = [sugerencia, codigo && `Código ${codigo} de NubeFacT.`].filter(Boolean)
    toast.error(err.message, { description: partes.join(' '), duration: Infinity })
  } else toast.error(err instanceof Error ? err.message : texto)
}

/** Avisa cómo quedó un comprobante según su estado. */
export function avisarResultado(c: Comprobante) {
  if (c.estado === 'aceptado' || c.estado === 'emitido' || c.estado === 'anulado') toast.success(c.mensaje)
  else toast.warning(c.mensaje, { description: c.error?.sugerencia, duration: 12_000 })
}
