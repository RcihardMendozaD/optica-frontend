import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { nombreCompleto } from '@/lib/format'
import type { ComprobanteInput } from '@/services/ventas.service'
import type { Cliente } from '@/types'

/** Desde este importe SUNAT exige identificar al cliente en la boleta */
export const TOPE_SIN_DOCUMENTO = 700

export const DOCUMENTOS = [
  { value: 'DNI', label: 'DNI' },
  { value: 'RUC', label: 'RUC' },
  { value: 'CE', label: 'Carné de extranjería' },
  { value: 'PASAPORTE', label: 'Pasaporte' },
  { value: 'SIN_DOCUMENTO', label: 'Sin documento' },
] as const

const FORMATO = {
  RUC: [/^(10|15|16|17|20)\d{9}$/, '11 dígitos; empieza con 10, 15, 16, 17 o 20'],
  DNI: [/^\d{8}$/, '8 dígitos'],
  CE: [/^[A-Za-z0-9]{9,12}$/, 'De 9 a 12 letras o números'],
  PASAPORTE: [/^[A-Za-z0-9]{5,12}$/, 'De 5 a 12 letras o números'],
} as const

/** Dígito verificador (módulo 11) */
function rucValido(ruc: string) {
  const suma = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2].reduce((s, peso, i) => s + peso * Number(ruc[i]), 0)
  return (11 - (suma % 11)) % 10 === Number(ruc[10])
}

/** Mismas reglas que ComprobanteIn en optica-backend. */
const crearSchema = (total: number) =>
  z
    .object({
      tipo: z.enum(['boleta', 'factura']),
      tipoDocumento: z.enum(['DNI', 'RUC', 'CE', 'PASAPORTE', 'SIN_DOCUMENTO']),
      documento: z.string().trim(),
      denominacion: z.string().trim().max(100, 'Máximo 100 caracteres'),
      direccion: z.string().trim().max(100, 'Máximo 100 caracteres'),
      correo: z.string().trim().max(250, 'Máximo 250 caracteres'),
      enviarCorreo: z.boolean(),
      observaciones: z.string().trim().max(900, 'Máximo 900 caracteres'),
    })
    .superRefine((v, ctx) => {
      const mal = (campo: keyof typeof v, message: string) => ctx.addIssue({ code: 'custom', path: [campo], message })
      if (v.tipoDocumento === 'SIN_DOCUMENTO') {
        if (total >= TOPE_SIN_DOCUMENTO) mal('tipoDocumento', `Desde S/ ${TOPE_SIN_DOCUMENTO} la boleta necesita documento`)
      } else {
        const [formato, ayuda] = FORMATO[v.tipoDocumento]
        if (!formato.test(v.documento)) mal('documento', ayuda)
        else if (v.tipoDocumento === 'RUC' && !rucValido(v.documento)) mal('documento', 'Ese RUC no existe: revisa los dígitos')
        if (v.denominacion.length < 3) mal('denominacion', 'Escribe 3 caracteres o más')
      }
      if (v.tipo === 'factura' && !v.direccion) mal('direccion', 'Obligatoria en la factura')
      if (v.correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.correo)) mal('correo', 'El correo no es válido')
      else if (v.enviarCorreo && !v.correo) mal('correo', 'Escribe el correo para enviarlo')
    })

export type ComprobanteValues = z.infer<ReturnType<typeof crearSchema>>

const vacio: ComprobanteValues = {
  tipo: 'boleta',
  tipoDocumento: 'DNI',
  documento: '',
  denominacion: '',
  direccion: '',
  correo: '',
  enviarCorreo: false,
  observaciones: '',
}

/** Datos del paciente para el comprobante. Con RUC empieza como factura. */
export const valoresDeCliente = (c: Cliente): ComprobanteValues => ({
  ...vacio,
  tipo: c.tipoDocumento === 'RUC' ? 'factura' : 'boleta',
  tipoDocumento: c.tipoDocumento,
  documento: c.documento,
  denominacion: nombreCompleto(c).slice(0, 100),
  direccion: (c.direccion ?? '').slice(0, 100),
  correo: c.correo ?? '',
})

export function useComprobante(total: number, cliente?: Cliente) {
  const resolver = useMemo(() => zodResolver(crearSchema(total)), [total])
  return useForm<ComprobanteValues>({ resolver, defaultValues: cliente ? valoresDeCliente(cliente) : vacio })
}

export function comprobanteInput(v: ComprobanteValues): ComprobanteInput {
  const anonimo = v.tipoDocumento === 'SIN_DOCUMENTO'
  return {
    tipo: v.tipo,
    cliente: {
      tipoDocumento: v.tipoDocumento,
      documento: anonimo ? '' : v.documento,
      denominacion: anonimo ? '' : v.denominacion,
      direccion: v.direccion,
      correo: v.correo || null,
    },
    observaciones: v.observaciones,
    enviarCorreo: v.enviarCorreo,
  }
}
