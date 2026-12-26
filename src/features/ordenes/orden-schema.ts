import { z } from 'zod'

export const MONTURAS = [
  { value: 'Acetato', label: 'Acetato' },
  { value: 'Metal', label: 'Metal' },
  { value: 'Al aire', label: 'Al aire (3 piezas)' },
  { value: 'Semialaire', label: 'Semialaire (ranurado)' },
] as const
export const TIPOS_LENTE = ['Monofocal', 'Bifocal', 'Progresivo / Multifocal', 'Ocupacional'] as const
export const MATERIALES = ['Resina CR-39', 'Policarbonato', 'Alto Índice 1.67', 'Cristal'] as const
export const TRATAMIENTOS = ['Antirreflejo', 'Filtro Luz Azul', 'Fotocromático', 'Protección UV400', 'Endurecido', 'Polarizado'] as const

export const METODOS_PAGO = ['Efectivo', 'Tarjeta', 'Yape / Plin', 'Transferencia'] as const

/** Lo que va al fabricante. Solo hay orden si se lleva lunas. */
const orden = {
  montura: z.enum(['Acetato', 'Metal', 'Al aire', 'Semialaire']),
  tipoLente: z.enum(TIPOS_LENTE),
  material: z.enum(MATERIALES),
  tratamientos: z.array(z.string()),
  alturaPupilar: z.string().trim(),
  observaciones: z.string().trim(),
}

export type OrdenValues = z.infer<z.ZodObject<typeof orden>> & { modeloMontura: string }

export const ventaSchema = z
  .object({
    ...orden,
    conLunas: z.boolean(),
    monturaId: z.string().min(1, 'Elige la montura'),
    lunaId: z.string(),
    cantidadLunas: z.enum(['1', '2']),
    metodoPago: z.enum(METODOS_PAGO).or(z.literal('')),
  })
  // superRefine no corre si falla un tipo: por eso el pago vacío se revisa aquí y así salen todos los errores juntos.
  // Con "Solo montura" los campos de las lunas no se ven, así que tampoco se validan
  .superRefine((v, ctx) => {
    if (!v.metodoPago) ctx.addIssue({ code: 'custom', path: ['metodoPago'], message: 'Elige el método de pago' })
    if (!v.conLunas) return
    if (!v.lunaId) ctx.addIssue({ code: 'custom', path: ['lunaId'], message: 'Elige la luna' })
    if (v.alturaPupilar && !/^\d{1,2}(\.\d)?\s?(mm)?$/.test(v.alturaPupilar))
      ctx.addIssue({ code: 'custom', path: ['alturaPupilar'], message: 'Ej.: 18 mm' })
  })

export type VentaValues = z.infer<typeof ventaSchema>

export const ventaInicial: VentaValues = {
  conLunas: true,
  monturaId: '',
  lunaId: '',
  cantidadLunas: '2',
  metodoPago: '',
  montura: 'Acetato',
  tipoLente: 'Monofocal',
  material: 'Resina CR-39',
  tratamientos: ['Protección UV400'],
  alturaPupilar: '',
  observaciones: '',
}
