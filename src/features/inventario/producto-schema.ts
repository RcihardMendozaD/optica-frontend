import { z } from 'zod'
import type { ProductoInput } from '@/services/inventario.service'
import type { Producto } from '@/types'

export const CATEGORIAS = ['Montura', 'Luna', 'Lente de contacto', 'Accesorio'] as const

const unidades = z.string().trim().regex(/^\d{1,5}$/, 'Número entero entre 0 y 99999')

/** Mismas reglas que ProductoInventarioIn en optica-backend. */
export const productoSchema = z.object({
  codigo: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9][A-Z0-9._/-]{1,29}$/, 'De 2 a 30 letras, números o guiones, sin espacios'),
  nombre: z.string().trim().min(2, 'Ingresa el nombre').max(150, 'Máximo 150 caracteres'),
  categoria: z.enum(CATEGORIAS, 'Elige una categoría'),
  marca: z.string().trim().min(2, 'Ingresa la marca').max(80, 'Máximo 80 caracteres'),
  precio: z
    .string()
    .trim()
    .regex(/^\d{1,5}(\.\d{1,2})?$/, 'Ej.: 180 o 180.50')
    .refine((v) => Number(v) > 0 && Number(v) <= 99_999, 'Entre 0.01 y 99999'),
  stock: unidades,
  stockMinimo: unidades,
})

export type ProductoValues = z.infer<typeof productoSchema>

/** En un producto nuevo la categoría empieza sin elegir. */
export const valoresProducto = (p?: Producto): Partial<ProductoValues> => ({
  codigo: p?.codigo ?? '',
  nombre: p?.nombre ?? '',
  categoria: p?.categoria,
  marca: p?.marca ?? '',
  precio: p ? p.precio.toFixed(2) : '',
  stock: p ? String(p.stock) : '',
  stockMinimo: p ? String(p.stockMinimo) : '',
})

export const productoInput = (v: ProductoValues): ProductoInput => ({
  ...v,
  precio: Number(v.precio),
  stock: Number(v.stock),
  stockMinimo: Number(v.stockMinimo),
})
