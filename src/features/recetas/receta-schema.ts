import { z } from 'zod'
import type { Lensometria, Receta } from '@/types'

// Vacío o "—" se aceptan: no todas las mediciones aplican a cada paciente.
const vacio = /^$|^—$/
const dioptria = z
  .string()
  .trim()
  .refine((v) => vacio.test(v) || /^[+-]?\d{1,2}(\.\d{1,2})?$/.test(v), 'Formato: -2.00 o +1.25')
  .refine((v) => vacio.test(v) || !(Math.abs(Number(v)) > 30), 'Entre -30.00 y +30.00')
const eje = z
  .string()
  .trim()
  .refine((v) => vacio.test(v) || /^(180|1[0-7]\d|\d{1,2})°?$/.test(v), 'Eje entre 0° y 180°')
const texto = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`)

const lente = { esfera: dioptria, cilindro: dioptria, eje }
/** Un cilindro no se puede interpretar sin su eje. */
const conEje = (o: { cilindro: string; eje: string }) => !Number(o.cilindro.replace('—', '')) || !vacio.test(o.eje)
const faltaEje = { path: ['eje'], message: 'Falta el eje del cilindro' }

const medidaOjo = z.object({ ...lente, agudezaVisual: texto(20) }).refine(conEje, faltaEje)
const lensoOjo = z.object(lente).refine(conEje, faltaEje)

export const TIPOS_LENTE_ACTUAL = ['Monofocal', 'Bifocal', 'Multifocal'] as const

export const optometriaSchema = z.object({
  od: medidaOjo,
  oi: medidaOjo,
  distanciaPupilar: z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d{2}(\.\d{1,2})?$/.test(v) && Number(v) >= 30 && Number(v) <= 90), 'Entre 30 y 90 mm. Ej.: 64.00'),
  intermedia: texto(50),
  cerca: texto(50),
  doctorId: z.string().min(1, 'Elige al optometrista'),
  borrador: z.boolean(),
  lensometria: z
    .object({
      tipoLente: z.enum(TIPOS_LENTE_ACTUAL).or(z.literal('')),
      od: lensoOjo,
      oi: lensoOjo,
      intermedia: texto(50),
      cerca: texto(50),
      observacion: texto(255),
    })
    .refine((l) => l.tipoLente || [...Object.values(l.od), ...Object.values(l.oi), l.intermedia, l.cerca].every((v) => vacio.test(v)), {
      path: ['tipoLente'],
      message: 'Elige el tipo de lente de las lunas medidas',
    }),
})

export type OptometriaValues = z.infer<typeof optometriaSchema>

const ojoVacio = { esfera: '', cilindro: '', eje: '', agudezaVisual: '' }
const lensoVacio = { esfera: '', cilindro: '', eje: '' }

export function valoresIniciales(receta?: Receta, lenso?: Lensometria): OptometriaValues {
  return {
    od: { ...ojoVacio, ...receta?.od },
    oi: { ...ojoVacio, ...receta?.oi },
    distanciaPupilar: receta?.distanciaPupilar ?? '',
    intermedia: receta?.intermedia ?? '',
    cerca: receta?.cerca ?? '',
    doctorId: receta?.doctorId ?? '',
    borrador: receta?.borrador ?? false,
    lensometria: {
      tipoLente: lenso?.tipoLente ?? '',
      od: { ...lensoVacio, ...lenso?.od },
      oi: { ...lensoVacio, ...lenso?.oi },
      intermedia: lenso?.intermedia ?? '',
      cerca: lenso?.cerca ?? '',
      observacion: lenso?.observacion ?? '',
    },
  }
}
