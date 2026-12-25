/**
 * Modelos del dominio. Están pensados para mapear 1:1 con los DTO de la futura
 * API REST en Spring Boot (ids como string, fechas ISO "yyyy-MM-dd").
 */

export type Sexo = 'Masculino' | 'Femenino'
export type TipoDocumento = 'DNI' | 'CE' | 'RUC'

export interface Cliente {
  id: string
  /** N° de historia clínica visible en documentos impresos */
  numeroHistoria: string
  tipoDocumento: TipoDocumento
  documento: string
  nombres: string
  apellidos: string
  edad?: number
  sexo?: Sexo
  ocupacion?: string
  direccion?: string
  telefono: string
  correo?: string
  fechaRegistro: string
}

/** Medida de un ojo en la refracción subjetiva */
export interface MedidaOjo {
  esfera: string
  cilindro: string
  eje: string
  adicion: string
  /** Agudeza visual (Snellen), ej. 20/20 */
  agudezaVisual: string
}

export interface Receta {
  id: string
  clienteId: string
  citaId?: string
  fecha: string
  od: MedidaOjo
  oi: MedidaOjo
  /** Distancia interpupilar en mm */
  distanciaPupilar: string
  intermedia?: string
  cerca?: string
  optometrista: string
  borrador: boolean
}

/** Medida de las lunas que el paciente ya usa (no se imprime en la receta) */
export interface Lensometria {
  od: { esfera: string; cilindro: string; eje: string }
  oi: { esfera: string; cilindro: string; eje: string }
  observacion?: string
}

/** Recorrido del paciente: Admisión → Optometría → Oftalmología → Óptica */
export type EstadoCita =
  | 'optometria'
  | 'oftalmologia'
  | 'optica'
  | 'control'
  | 'alta'
  | 'finalizado'

export type MotivoCita = 'Evaluación integral' | 'Medida de vista' | 'Control' | 'Emergencia'

export type ResultadoOptica = 'COMPRO' | 'NO_COMPRO'

export interface Cita {
  id: string
  clienteId: string
  fecha: string
  hora: string
  motivo: MotivoCita
  estado: EstadoCita
  recetaId?: string
  lensometria?: Lensometria
  medicamentos?: MedicamentoRecetado[]
  resultadoOptica?: ResultadoOptica
}

/** Medicamento del catálogo real (GET /api/productos de optica-backend) */
export interface Medicamento {
  id: number
  nombre_producto: string
  concentracion: string | null
  /** Ingrediente farmacéutico activo */
  nombre_ifa: string
}

/** Línea de la receta de medicamentos creada en Óptica */
export interface MedicamentoRecetado {
  productoId: number
  nombre: string
  /** Cada cuántas horas se administra; null mientras no se haya indicado */
  periodoHoras: number | null
}

export type CategoriaProducto = 'Montura' | 'Luna' | 'Lente de contacto' | 'Accesorio'

export interface Producto {
  id: string
  codigo: string
  nombre: string
  categoria: CategoriaProducto
  marca: string
  precio: number
  stock: number
  stockMinimo: number
}

export type EstadoOrden = 'pendiente' | 'en_laboratorio' | 'lista' | 'entregada'
export type TipoMontura = 'Acetato' | 'Metal' | 'Al aire' | 'Semialaire'
export type TipoLente = 'Monofocal' | 'Bifocal' | 'Progresivo / Multifocal' | 'Ocupacional'
export type MaterialLente = 'Resina CR-39' | 'Policarbonato' | 'Alto Índice 1.67' | 'Cristal'

/** Orden de laboratorio para el fabricante de lentes */
export interface OrdenTrabajo {
  id: string
  citaId: string
  clienteId: string
  recetaId?: string
  fecha: string
  montura: TipoMontura
  modeloMontura?: string
  tipoLente: TipoLente
  material: MaterialLente
  tratamientos: string[]
  alturaPupilar?: string
  observaciones?: string
  estado: EstadoOrden
}

export type MetodoPago = 'Efectivo' | 'Tarjeta' | 'Yape / Plin' | 'Transferencia'

export interface ItemVenta {
  productoId: string
  descripcion: string
  cantidad: number
  precioUnitario: number
}

export interface Venta {
  id: string
  clienteId: string
  ordenId?: string
  fecha: string
  items: ItemVenta[]
  total: number
  metodoPago: MetodoPago
}

/** Datos devueltos por la consulta de DNI (RENIEC vía Factiliza) */
export interface PersonaReniec {
  numero: string
  nombres: string
  apellidoPaterno: string
  apellidoMaterno: string
  direccion?: string
}

export interface Usuario {
  usuario: string
  nombre: string
  rol: string
}

/** Cita con sus relaciones resueltas (lo que devolvería un endpoint de detalle) */
export interface CitaDetalle extends Cita {
  cliente: Cliente
  receta?: Receta
}

export interface OrdenDetalle extends OrdenTrabajo {
  cliente: Cliente
  receta?: Receta
}

export interface VentaDetalle extends Venta {
  cliente: Cliente
}

export interface RecetaDetalle extends Receta {
  cliente: Cliente
}
