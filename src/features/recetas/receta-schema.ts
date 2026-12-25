import { z } from 'zod'
import type { Lensometria, Receta } from '@/types'

// Vacío o "—" se aceptan: no todas las mediciones aplican a cada paciente.
const vacio = /^$|^—$/
const dioptria = z
  .string()
  .trim()
  .refine((v) => vacio.test(v) || /^[+-]?\d{1,2}(\.\d{1,2})?$/.test(v), 'Formato: -2.00 o +1.25')
const eje = z
  .string()
  .trim()
  .refine((v) => vacio.test(v) || /^(180|1[0-7]\d|\d{1,2})°?$/.test(v), 'Eje entre 0° y 180°')
const texto = z.string().trim()

const medidaOjo = z.object({
  esfera: dioptria,
  cilindro: dioptria,
  eje,
  adicion: dioptria,
  agudezaVisual: texto,
})

const lensoOjo = z.object({ esfera: dioptria, cilindro: dioptria, eje })

export const optometriaSchema = z.object({
  od: medidaOjo,
  oi: medidaOjo,
  distanciaPupilar: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{2}(\.\d{1,2})?$/.test(v), 'Ej. 64.00'),
  intermedia: texto,
  cerca: texto,
  optometrista: z.string().trim().min(3, 'Indica el nombre del optometrista (va en la firma)'),
  borrador: z.boolean(),
  lensometria: z.object({ od: lensoOjo, oi: lensoOjo, observacion: texto }),
})

export type OptometriaValues = z.infer<typeof optometriaSchema>

const ojoVacio = { esfera: '', cilindro: '', eje: '', adicion: '', agudezaVisual: '' }
const lensoVacio = { esfera: '', cilindro: '', eje: '' }

export function valoresIniciales(receta?: Receta, lenso?: Lensometria): OptometriaValues {
  return {
    od: { ...ojoVacio, ...receta?.od },
    oi: { ...ojoVacio, ...receta?.oi },
    distanciaPupilar: receta?.distanciaPupilar ?? '',
    intermedia: receta?.intermedia ?? '',
    cerca: receta?.cerca ?? '',
    optometrista: receta?.optometrista ?? '',
    borrador: receta?.borrador ?? false,
    lensometria: {
      od: { ...lensoVacio, ...lenso?.od },
      oi: { ...lensoVacio, ...lenso?.oi },
      observacion: lenso?.observacion ?? '',
    },
  }
}
