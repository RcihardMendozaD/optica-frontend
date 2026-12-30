import { z } from 'zod'

export const MOTIVOS = [
  { value: 'Evaluación integral', label: 'Evaluación oftalmológica integral' },
  { value: 'Medida de vista', label: 'Medida de vista / Refracción' },
  { value: 'Control', label: 'Cita de control' },
  { value: 'Emergencia', label: 'Emergencia ocular' },
  { value: 'Procedimiento', label: 'Procedimiento' },
  { value: 'Exámenes auxiliares', label: 'Exámenes auxiliares' },
] as const

export const citaSchema = z.object({
  fecha: z.string().min(1, 'Elige la fecha de la cita'),
  hora: z.string().regex(/^\d{2}:\d{2}$/, 'Elige la hora de la cita'),
  motivo: z.enum(['Evaluación integral', 'Medida de vista', 'Control', 'Emergencia',
    'Procedimiento', 'Exámenes auxiliares'  
  ]),
})

export type CitaValues = z.infer<typeof citaSchema>
