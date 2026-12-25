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

export const ordenSchema = z.object({
  montura: z.enum(['Acetato', 'Metal', 'Al aire', 'Semialaire']),
  modeloMontura: z.string().trim(),
  tipoLente: z.enum(TIPOS_LENTE),
  material: z.enum(MATERIALES),
  tratamientos: z.array(z.string()),
  alturaPupilar: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{1,2}(\.\d)?\s?(mm)?$/.test(v), 'Ej.: 18 mm'),
  observaciones: z.string().trim(),
})

export type OrdenValues = z.infer<typeof ordenSchema>

export const ordenInicial: OrdenValues = {
  montura: 'Acetato',
  modeloMontura: '',
  tipoLente: 'Monofocal',
  material: 'Resina CR-39',
  tratamientos: ['Protección UV400'],
  alturaPupilar: '',
  observaciones: '',
}
