import { z } from 'zod'

export const MOTIVOS = [
  { value: 'Evaluación integral', label: 'Evaluación oftalmológica integral' },
  { value: 'Medida de vista', label: 'Medida de vista / Refracción' },
  { value: 'Control', label: 'Cita de control' },
  { value: 'Emergencia', label: 'Emergencia ocular' },
] as const

export const TIPOS_DOCUMENTO = [
  { value: 'DNI', label: 'DNI' },
  { value: 'CE', label: 'Carnet de extranjería' },
  { value: 'RUC', label: 'RUC' },
] as const

export const admisionSchema = z
  .object({
    tipoDocumento: z.enum(['DNI', 'CE', 'RUC']),
    documento: z.string().trim().min(1, 'Ingresa el número de documento'),
    nombres: z.string().trim().min(2, 'Ingresa los nombres o la razón social'),
    apellidos: z.string().trim(),
    edad: z
      .string()
      .trim()
      .refine((v) => v === '' || (/^\d{1,3}$/.test(v) && Number(v) <= 120), 'Edad entre 0 y 120'),
    sexo: z.enum(['Masculino', 'Femenino']).or(z.literal('')),
    ocupacion: z.string().trim(),
    direccion: z.string().trim(),
    telefono: z
      .string()
      .trim()
      .regex(/^9\d{2} ?\d{3} ?\d{3}$/, 'Celular de 9 dígitos que empiece con 9'),
    correo: z.email('Correo no válido').or(z.literal('')),
    fecha: z.string().min(1, 'Elige la fecha de la cita'),
    hora: z.string().regex(/^\d{2}:\d{2}$/, 'Elige la hora de la cita'),
    motivo: z.enum(['Evaluación integral', 'Medida de vista', 'Control', 'Emergencia']),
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

export type AdmisionValues = z.infer<typeof admisionSchema>
