import { api, notifyDataChange } from '@/services/http'
import type {
  Comprobante,
  ComprobanteDetalle,
  ConfiguracionFacturacion,
  DocumentoComprobante,
  MetodoPago,
  OrdenTrabajo,
  TipoVenta,
  Venta,
} from '@/types'

export interface DescuentoInput {
  tipo: 'porcentaje' | 'monto'
  valor: number
}

export interface ComprobanteInput {
  tipo: TipoVenta
  cliente: { tipoDocumento: DocumentoComprobante; documento: string; denominacion: string; direccion: string; correo: string | null }
  observaciones: string
  enviarCorreo: boolean
}

export type OrdenInput = Omit<OrdenTrabajo, 'id' | 'citaId' | 'fecha' | 'estado' | 'ventaAnulada' | 'productos'>

export interface VentaInput {
  citaId?: number
  clienteId?: number
  items: { productoId: number; cantidad: number; descuento: DescuentoInput | null }[]
  descuentoGlobal: DescuentoInput | null
  metodoPago: MetodoPago
  comprobante: ComprobanteInput
  /** Para el fabricante; solo con citaId */
  orden?: OrdenInput | null
  /** El que ve el usuario: si el precio cambió, la API responde 409 */
  total: number
}

export interface NotaInput {
  tipo: 'nota_credito' | 'nota_debito'
  codigo: number
  motivo: string
  items?: { itemId: number; cantidad?: number; monto?: number }[]
  monto?: number
  conIgv?: boolean
  enviarCorreo: boolean
}

/** Las listas se recargan también si falla: el error pudo cambiar el estado del comprobante. */
async function yAvisar<T>(peticion: Promise<T>): Promise<T> {
  try {
    return await peticion
  } finally {
    notifyDataChange()
  }
}

export const ventasService = {
  /** GET /ventas → la más reciente primero */
  listar(): Promise<Venta[]> {
    return api.get('/ventas')
  },

  /** POST /ventas → registra la venta, descuenta el stock y emite la factura o boleta */
  vender(venta: VentaInput): Promise<Comprobante> {
    return yAvisar(api.post('/ventas', venta))
  },

  /** POST /ventas/{id}/comprobante → para una venta sin factura o boleta vigente */
  emitir(ventaId: string, comprobante: ComprobanteInput): Promise<Comprobante> {
    return yAvisar(api.post(`/ventas/${ventaId}/comprobante`, comprobante))
  },
}

export const comprobantesService = {
  /** GET /comprobantes → facturas, boletas y notas */
  listar(): Promise<Comprobante[]> {
    return api.get('/comprobantes')
  },

  /** GET /comprobantes/{id} → con sus notas */
  obtener(id: string): Promise<ComprobanteDetalle> {
    return api.get(`/comprobantes/${encodeURIComponent(id)}`)
  },

  /** GET /comprobantes/configuracion → emisor, IGV y tipos de nota */
  configuracion(): Promise<ConfiguracionFacturacion> {
    return api.get('/comprobantes/configuracion')
  },

  /** POST /comprobantes/sincronizar → pregunta por los que esperan respuesta */
  async sincronizar(): Promise<void> {
    const { actualizados } = await api.post<{ actualizados: number }>('/comprobantes/sincronizar', {})
    if (actualizados) notifyDataChange()
  },

  /** POST /comprobantes/{id}/notas */
  emitirNota(id: string, nota: NotaInput): Promise<Comprobante> {
    return yAvisar(api.post(`/comprobantes/${id}/notas`, nota))
  },

  /** POST /comprobantes/{id}/consultar → estado actual en NubeFacT */
  consultar(id: string): Promise<Comprobante> {
    return yAvisar(api.post(`/comprobantes/${id}/consultar`, {}))
  },

  /** POST /comprobantes/{id}/reenviar */
  reenviar(id: string): Promise<Comprobante> {
    return yAvisar(api.post(`/comprobantes/${id}/reenviar`, {}))
  },

  /** POST /comprobantes/{id}/anular → comunica la baja a SUNAT */
  anular(id: string, motivo: string, devolverStock: boolean): Promise<Comprobante> {
    return yAvisar(api.post(`/comprobantes/${id}/anular`, { motivo, devolverStock }))
  },

  /** DELETE /comprobantes/{id} → solo si no llegó a emitirse */
  descartar(id: string): Promise<void> {
    return yAvisar(api.delete(`/comprobantes/${id}`))
  },
}
