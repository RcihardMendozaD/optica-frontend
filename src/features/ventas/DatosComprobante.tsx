import { ChevronDownIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Controller, type UseFormReturn, useWatch } from 'react-hook-form'
import { SelectField, TextField } from '@/components/shared/form-fields'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { type ComprobanteValues, DOCUMENTOS } from '@/features/ventas/comprobante-schema'
import { cn } from '@/lib/utils'

const TIPOS = [
  { valor: 'boleta', titulo: 'Boleta', detalle: 'Persona natural' },
  { valor: 'factura', titulo: 'Factura', detalle: 'Empresa o negocio con RUC' },
] as const

/** Boleta o factura y a nombre de quién sale. */
export function DatosComprobante({ form }: { form: UseFormReturn<ComprobanteValues> }) {
  const [tipo, tipoDocumento] = useWatch({ control: form.control, name: ['tipo', 'tipoDocumento'] })
  // Datos de la boleta, para recuperarlos si se vuelve de factura
  const boleta = useRef<ComprobanteValues>(null)
  const { errors } = form.formState
  const [masDatos, setMasDatos] = useState(false)
  // Un error no puede quedar escondido
  const abierto = masDatos || !!(errors.correo || errors.observaciones || (tipo === 'boleta' && errors.direccion))
  const anonimo = tipoDocumento === 'SIN_DOCUMENTO'

  function cambiarTipo(nuevo: ComprobanteValues['tipo']) {
    if (nuevo === tipo) return
    const v = form.getValues()
    if (nuevo === 'factura') {
      boleta.current = v
      // Los datos de la persona no sirven para la empresa
      form.reset({ ...v, tipo: 'factura', tipoDocumento: 'RUC', ...(v.tipoDocumento !== 'RUC' && { documento: '', denominacion: '', direccion: '' }) }, { keepDefaultValues: true })
    } else {
      form.reset(boleta.current ? { ...boleta.current, tipo: 'boleta' } : { ...v, tipo: 'boleta' }, { keepDefaultValues: true })
    }
  }

  // Al cambiar de documento, los errores del anterior ya no corresponden
  useEffect(() => form.clearErrors(['documento', 'denominacion', 'tipoDocumento']), [tipoDocumento, form])

  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Tipo de comprobante" className="grid gap-3 sm:grid-cols-2">
        {TIPOS.map((t) => (
          <Label
            key={t.valor}
            className={cn('cursor-pointer rounded-md border p-3 transition-colors hover:bg-muted/60', tipo === t.valor && 'border-primary/40 bg-accent')}
          >
            <input type="radio" name="tipoComprobante" className="size-4 accent-primary" checked={tipo === t.valor} onChange={() => cambiarTipo(t.valor)} />
            <span>
              {t.titulo}
              <span className="block text-xs font-normal text-muted-foreground">{t.detalle}</span>
            </span>
          </Label>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-6">
        {tipo === 'boleta' && <SelectField form={form} name="tipoDocumento" label="Documento" options={DOCUMENTOS} className="sm:col-span-3" />}
        {anonimo ? (
          <p className="self-end rounded-md border border-dashed p-2 text-sm text-muted-foreground sm:col-span-3">Sale a nombre de «Clientes varios».</p>
        ) : (
          <>
            <TextField
              form={form}
              name="documento"
              label={tipo === 'factura' ? 'RUC' : 'Número'}
              inputMode={tipoDocumento === 'DNI' || tipoDocumento === 'RUC' ? 'numeric' : 'text'}
              maxLength={12}
              autoComplete="off"
              className={tipo === 'factura' ? 'sm:col-span-2' : 'sm:col-span-3'}
            />
            <TextField
              form={form}
              name="denominacion"
              label={tipo === 'factura' ? 'Razón social' : 'Nombre completo'}
              autoComplete="off"
              className={tipo === 'factura' ? 'sm:col-span-4' : 'sm:col-span-6'}
            />
          </>
        )}
        {tipo === 'factura' && <TextField form={form} name="direccion" label="Dirección fiscal" autoComplete="off" className="sm:col-span-6" />}
        {abierto ? (
          <>
            {tipo === 'boleta' && <TextField form={form} name="direccion" label="Dirección" autoComplete="off" className="sm:col-span-6" />}
            <TextField form={form} name="correo" type="email" label="Correo" autoComplete="off" className="sm:col-span-3" />
            <TextField form={form} name="observaciones" label="Observaciones" autoComplete="off" className="sm:col-span-3" />
            <Controller
              control={form.control}
              name="enviarCorreo"
              render={({ field }) => (
                <Label className="font-normal sm:col-span-6">
                  <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />
                  Enviar el comprobante a ese correo
                </Label>
              )}
            />
          </>
        ) : (
          <Button type="button" variant="ghost" size="sm" className="justify-self-start sm:col-span-6" onClick={() => setMasDatos(true)}>
            <ChevronDownIcon /> Enviar por correo u otros datos (opcional)
          </Button>
        )}
      </div>
    </div>
  )
}
