import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2Icon, Loader2Icon, SearchIcon, TriangleAlertIcon } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { DatePickerField } from '@/components/shared/DatePickerField'
import { SelectField, TextField } from '@/components/shared/form-fields'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { type AdmisionValues, admisionSchema, MOTIVOS, TIPOS_DOCUMENTO } from '@/features/citas/admision-schema'
import { hoy, parseIsoDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { citasService } from '@/services/citas.service'
import { clientesService } from '@/services/clientes.service'
import { consultarDni } from '@/services/reniec.service'

const vacio: AdmisionValues = {
  tipoDocumento: 'DNI',
  documento: '',
  nombres: '',
  apellidos: '',
  edad: '',
  sexo: '',
  ocupacion: '',
  direccion: '',
  telefono: '',
  correo: '',
  fecha: hoy(),
  hora: '11:00',
  motivo: 'Evaluación integral',
}

type EstadoBusqueda = { tipo: 'ok' | 'aviso' | 'error'; mensaje: string } | null

/** Registro de paciente y cita: al enviarse, el paciente entra a la cola de Optometría. */
export function AdmisionForm() {
  const form = useForm<AdmisionValues>({ resolver: zodResolver(admisionSchema), defaultValues: vacio })
  const [buscando, setBuscando] = useState(false)
  const [busqueda, setBusqueda] = useState<EstadoBusqueda>(null)
  const tipoDocumento = useWatch({ control: form.control, name: 'tipoDocumento' })
  const docError = form.formState.errors.documento

  const rellenar = (valores: Partial<AdmisionValues>) =>
    Object.entries(valores).forEach(([k, v]) => {
      if (v !== undefined) form.setValue(k as keyof AdmisionValues, v as never, { shouldValidate: true })
    })

  async function buscarDocumento() {
    const documento = form.getValues('documento').trim()
    if (!(await form.trigger('documento'))) return
    setBuscando(true)
    setBusqueda(null)
    try {
      // 1) ¿Ya es paciente? Se precargan todos sus datos.
      const existente = await clientesService.buscarPorDocumento(documento)
      if (existente) {
        rellenar({
          nombres: existente.nombres,
          apellidos: existente.apellidos,
          edad: existente.edad?.toString() ?? '',
          sexo: existente.sexo ?? '',
          ocupacion: existente.ocupacion ?? '',
          direccion: existente.direccion ?? '',
          telefono: existente.telefono,
          correo: existente.correo ?? '',
        })
        setBusqueda({ tipo: 'ok', mensaje: `Paciente registrado (${existente.numeroHistoria}). Datos precargados.` })
        return
      }
      // 2) Paciente nuevo con DNI: se consulta RENIEC.
      if (tipoDocumento !== 'DNI') {
        setBusqueda({ tipo: 'aviso', mensaje: 'Paciente nuevo. Completa sus datos manualmente.' })
        return
      }
      const { persona, origen } = await consultarDni(documento)
      rellenar({
        nombres: persona.nombres,
        apellidos: `${persona.apellidoPaterno} ${persona.apellidoMaterno}`.trim(),
        direccion: persona.direccion ?? '',
      })
      setBusqueda(
        origen === 'api'
          ? { tipo: 'ok', mensaje: 'Datos obtenidos de RENIEC.' }
          : { tipo: 'aviso', mensaje: 'RENIEC no respondió: se cargaron datos de prueba locales.' },
      )
    } catch (err) {
      setBusqueda({ tipo: 'error', mensaje: err instanceof Error ? err.message : 'No se pudo consultar el documento.' })
    } finally {
      setBuscando(false)
    }
  }

  async function onSubmit(v: AdmisionValues) {
    try {
      const cita = await citasService.registrarAdmision({
        cliente: {
          tipoDocumento: v.tipoDocumento,
          documento: v.documento,
          nombres: v.nombres,
          apellidos: v.apellidos,
          edad: v.edad ? Number(v.edad) : undefined,
          sexo: v.sexo || undefined,
          ocupacion: v.ocupacion || undefined,
          direccion: v.direccion || undefined,
          telefono: v.telefono.replace(/\s/g, ''),
          correo: v.correo || undefined,
        },
        fecha: v.fecha,
        hora: v.hora,
        motivo: v.motivo,
      })
      toast.success(`Cita creada para ${cita.cliente.nombres}. Enviado a Optometría.`)
      form.reset({ ...vacio, fecha: hoy() })
      setBusqueda(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo registrar la cita.')
    }
  }

  const BusquedaIcon = busqueda?.tipo === 'ok' ? CheckCircle2Icon : TriangleAlertIcon

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
          <SelectField form={form} name="tipoDocumento" label="Tipo" options={TIPOS_DOCUMENTO} />
          <Field data-invalid={!!docError}>
            <FieldLabel htmlFor="f-documento">N° de documento</FieldLabel>
            <div className="flex gap-2">
              <Input
                id="f-documento"
                inputMode={tipoDocumento === 'CE' ? 'text' : 'numeric'}
                autoComplete="off"
                placeholder={tipoDocumento === 'RUC' ? '11 dígitos' : tipoDocumento === 'CE' ? '9 a 12 caracteres' : '8 dígitos'}
                aria-invalid={!!docError}
                className="font-mono tracking-wider"
                {...form.register('documento', { onChange: () => setBusqueda(null) })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    void buscarDocumento()
                  }
                }}
              />
              <Button type="button" onClick={buscarDocumento} disabled={buscando}>
                {buscando ? <Loader2Icon className="animate-spin" /> : <SearchIcon />}
                Buscar
              </Button>
            </div>
            {busqueda ? (
              <FieldDescription
                className={cn(
                  'flex items-center gap-1.5',
                  busqueda.tipo === 'ok' && 'text-success',
                  busqueda.tipo === 'error' && 'text-destructive',
                )}
                role="status"
              >
                <BusquedaIcon className="size-3.5 shrink-0" /> {busqueda.mensaje}
              </FieldDescription>
            ) : (
              !docError && <FieldDescription>Busca primero entre los pacientes; si es nuevo, en RENIEC.</FieldDescription>
            )}
            <FieldError errors={[docError]} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField form={form} name="nombres" label={tipoDocumento === 'RUC' ? 'Razón social' : 'Nombres'} autoComplete="off" />
          <TextField form={form} name="apellidos" label="Apellidos" autoComplete="off" />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <TextField form={form} name="edad" label="Edad" inputMode="numeric" placeholder="Ej.: 32" />
          <SelectField form={form} name="sexo" label="Sexo" options={['Masculino', 'Femenino']} />
          <TextField form={form} name="ocupacion" label="Ocupación" placeholder="Ej.: Docente" className="col-span-2 sm:col-span-1" />
        </div>

        <TextField form={form} name="direccion" label="Dirección / domicilio" placeholder="Ej.: Av. Militar 1707, Lince" />

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField form={form} name="telefono" label="Teléfono" type="tel" placeholder="Ej.: 987 654 321" />
          <TextField form={form} name="correo" label="Correo electrónico" type="email" placeholder="Ej.: paciente@correo.com" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <DatePickerField form={form} name="fecha" label="Fecha de cita" minDate={parseIsoDate(hoy())} />
          <TextField form={form} name="hora" label="Hora de cita" type="time" />
        </div>

        <SelectField form={form} name="motivo" label="Motivo de consulta" options={MOTIVOS} />

        <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2Icon className="animate-spin" />}
          Generar cita y enviar a Optometría
        </Button>
      </FieldGroup>
    </form>
  )
}
