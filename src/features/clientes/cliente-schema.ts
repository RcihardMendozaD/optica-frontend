import { z } from 'zod'
import { hoy } from '@/lib/format'

export const TIPOS_DOCUMENTO = [
  { value: 'DNI', label: 'DNI' },
  { value: 'CE', label: 'Carnet de extranjería' },
  { value: 'RUC', label: 'RUC' },
] as const

export const clienteSchema = z
  .object({
    tipoDocumento: z.enum(['DNI', 'CE', 'RUC']),
    documento: z.string().trim().min(1, 'Ingresa el número de documento'),
    nombres: z.string().trim().min(2, 'Ingresa los nombres o la razón social'),
    apellidos: z.string().trim(),
    fechaNacimiento: z
      .string()
      .refine((v) => v === '' || (/^\d{4}-\d{2}-\d{2}$/.test(v) && v >= '1900-01-01' && v <= hoy()), 'Fecha entre 1900 y hoy'),
    sexo: z.enum(['Masculino', 'Femenino']).or(z.literal('')),
    ocupacion: z.string().trim(),
    direccion: z.string().trim(),
    telefono: z
      .string()
      .trim()
      .regex(/^9\d{2} ?\d{3} ?\d{3}$/, 'Celular de 9 dígitos que empiece con 9'),
    correo: z.email('Correo no válido').or(z.literal('')),
  })
  .superRefine((v, ctx) => {
    const reglas = {
      DNI: [/^\d{8}$/, 'El DNI tiene 8 dígitos'],
      CE: [/^[A-Z0-9]{9,12}$/i, 'El carnet tiene de 9 a 12 caracteres alfanuméricos'],
      RUC: [/^(10|15|16|17|20)\d{9}$/, 'El RUC tiene 11 dígitos y empieza con 10, 15, 16, 17 o 20'],
    } as const
    const [re, msg] = reglas[v.tipoDocumento]
    if (!re.test(v.documento)) ctx.addIssue({ code: 'custom', path: ['documento'], message: msg })
    if (v.tipoDocumento !== 'RUC' && !v.apellidos) {
      ctx.addIssue({ code: 'custom', path: ['apellidos'], message: 'Ingresa los apellidos' })
    }
  })

export type ClienteValues = z.infer<typeof clienteSchema>
