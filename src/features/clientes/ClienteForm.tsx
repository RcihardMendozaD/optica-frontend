import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2Icon, Loader2Icon, SearchIcon, TriangleAlertIcon } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { SelectField, TextField } from '@/components/shared/form-fields'
import { Button } from '@/components/ui/button'
import { Card, CardFooter } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { clienteSchema, type ClienteValues, TIPOS_DOCUMENTO } from '@/features/clientes/cliente-schema'
import { calcularEdad, formatEdad, hoy } from '@/lib/format'
import { cn } from '@/lib/utils'
import { type ClienteInput, clientesService } from '@/services/clientes.service'
import { consultarDni } from '@/services/reniec.service'
import type { Cliente, TipoDocumento } from '@/types'

const vacio: ClienteValues = {
  tipoDocumento: 'DNI',
  documento: '',
  nombres: '',
  apellidos: '',
  fechaNacimiento: '',
  sexo: '',
  ocupacion: '',
  direccion: '',
  telefono: '',
  correo: '',
}

type EstadoBusqueda = { tipo: 'ok' | 'aviso' | 'error'; mensaje: string } | null

const tipoSegunDocumento = (documento: string): TipoDocumento =>
  !documento || /^\d{8}$/.test(documento) ? 'DNI' : /^\d{11}$/.test(documento) ? 'RUC' : 'CE'

interface Props {
  documentoInicial?: string
  /** `cambios`: datos editados de un cliente ya registrado; la API los guarda junto con la cita */
  onGenerarCita: (cliente: Cliente, cambios?: ClienteInput) => void
}

const hayCambios = (cliente: Cliente, datos: ClienteInput) =>
  (Object.keys(datos) as (keyof ClienteInput)[]).some((k) => (datos[k] ?? '') !== (cliente[k] ?? ''))

/** Registro de clientes; si el documento ya existe, carga sus datos para generar otra cita. */
export function ClienteForm({ documentoInicial = '', onGenerarCita }: Props) {
  const form = useForm<ClienteValues>({ resolver: zodResolver(clienteSchema), defaultValues: { ...vacio, documento: documentoInicial, tipoDocumento: tipoSegunDocumento(documentoInicial) } })
  const [buscando, setBuscando] = useState(false)
  const [existente, setExistente] = useState<Cliente | null>(null)
  const [busqueda, setBusqueda] = useState<EstadoBusqueda>(null)
  const tipoDocumento = useWatch({ control: form.control, name: 'tipoDocumento' })
  const edad = calcularEdad(useWatch({ control: form.control, name: 'fechaNacimiento' }))
  const docError = form.formState.errors.documento
  const ocupado = buscando || form.formState.isSubmitting

  const rellenar = (valores: Partial<ClienteValues>) =>
    Object.entries(valores).forEach(([k, v]) => {
      if (v !== undefined) form.setValue(k as keyof ClienteValues, v as never, { shouldValidate: true })
    })

  async function buscarDocumento() {
    const documento = form.getValues('documento').trim()
    if (!(await form.trigger('documento'))) return
    setBuscando(true)
    setBusqueda(null)
    try {
      // 1) ¿Ya está registrado? Se precargan todos sus datos.
      const encontrado = await clientesService.buscarPorDocumento(documento)
      if (encontrado) {
        setExistente(encontrado)
        rellenar({
          tipoDocumento: encontrado.tipoDocumento,
          nombres: encontrado.nombres,
          apellidos: encontrado.apellidos,
          fechaNacimiento: encontrado.fechaNacimiento ?? '',
          sexo: encontrado.sexo ?? '',
          ocupacion: encontrado.ocupacion ?? '',
          direccion: encontrado.direccion ?? '',
          telefono: encontrado.telefono,
          correo: encontrado.correo ?? '',
        })
        setBusqueda({ tipo: 'ok', mensaje: `Ya registrado (${encontrado.numeroHistoria}). Si cambias sus datos, se guardan al generar la cita.` })
        return
      }
      // 2) Cliente nuevo con DNI: se consulta RENIEC.
      if (tipoDocumento !== 'DNI') {
        setBusqueda({ tipo: 'aviso', mensaje: 'Cliente nuevo. Completa sus datos manualmente.' })
        return
      }
      const persona = await consultarDni(documento)
      rellenar({
        nombres: persona.nombres,
        apellidos: `${persona.apellidoPaterno} ${persona.apellidoMaterno}`.trim(),
        direccion: persona.direccion ?? '',
      })
      setBusqueda({ tipo: 'ok', mensaje: 'Datos obtenidos de RENIEC.' })
    } catch (err) {
      setBusqueda({ tipo: 'error', mensaje: err instanceof Error ? err.message : 'No se pudo consultar el documento.' })
    } finally {
      setBuscando(false)
    }
  }

  const guardar = (generarCita: boolean) =>
    form.handleSubmit(async (v) => {
      const datos: ClienteInput = {
        tipoDocumento: v.tipoDocumento,
        documento: v.documento,
        nombres: v.nombres,
        apellidos: v.apellidos,
        fechaNacimiento: v.fechaNacimiento || undefined,
        sexo: v.sexo || undefined,
        ocupacion: v.ocupacion || undefined,
        direccion: v.direccion || undefined,
        telefono: v.telefono.replace(/\s/g, ''),
        correo: v.correo || undefined,
      }
      try {
        if (existente) return onGenerarCita(existente, hayCambios(existente, datos) ? datos : undefined)
        const cliente = await clientesService.registrar(datos)
        toast.success(`${cliente.nombres} registrado con ${cliente.numeroHistoria}.`)
        if (generarCita) return onGenerarCita(cliente)
        form.reset(vacio)
        setExistente(null)
        setBusqueda(null)
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'No se pudo guardar el cliente.')
      }
    })

  /** Al cambiar el documento, los datos cargados ya no corresponden a esa persona. */
  function alCambiarDocumento() {
    if (busqueda && busqueda.tipo !== 'error') {
      const { tipoDocumento, documento } = form.getValues()
      form.reset({ ...vacio, tipoDocumento, documento })
    }
    setExistente(null)
    setBusqueda(null)
  }

  const BusquedaIcon = busqueda?.tipo === 'ok' ? CheckCircle2Icon : TriangleAlertIcon

  return (
    <form onSubmit={guardar(true)} noValidate className="flex flex-1 flex-col">
      <Card className="flex-1 pt-0">
        <div className="flex-1 divide-y">
          <Seccion titulo="Identificación" descripcion="Busca el documento para traer los datos del cliente o de RENIEC.">
            <div className="grid gap-4 sm:grid-cols-[14rem_minmax(0,1fr)]">
              <SelectField form={form} name="tipoDocumento" label="Tipo" options={TIPOS_DOCUMENTO} disabled={!!existente} />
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
                    readOnly={buscando}
                    {...form.register('documento', { onChange: alCambiarDocumento })}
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
                  !docError && <FieldDescription>Busca primero entre los clientes; si es nuevo, en RENIEC.</FieldDescription>
                )}
                <FieldError errors={[docError]} />
              </Field>
            </div>
          </Seccion>

          <Seccion titulo="Datos personales" descripcion="Aparecen en la historia clínica y en las recetas.">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField form={form} name="nombres" label={tipoDocumento === 'RUC' ? 'Razón social' : 'Nombres'} autoComplete="off" />
              <TextField form={form} name="apellidos" label="Apellidos" autoComplete="off" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                form={form}
                name="fechaNacimiento"
                label="Fecha de nacimiento"
                type="date"
                min="1900-01-01"
                max={hoy()}
                description={edad === undefined ? 'La edad se calcula sola.' : `Edad: ${formatEdad(edad)}`}
              />
              <SelectField form={form} name="sexo" label="Sexo" options={['Masculino', 'Femenino']} />
              <TextField form={form} name="ocupacion" label="Ocupación" placeholder="Ej.: Docente" />
            </div>
          </Seccion>

          <Seccion titulo="Contacto" descripcion="El teléfono es obligatorio para coordinar las citas.">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField form={form} name="telefono" label="Teléfono" type="tel" placeholder="Ej.: 987 654 321" />
              <TextField form={form} name="correo" label="Correo electrónico" type="email" placeholder="Ej.: paciente@correo.com" />
            </div>
            <TextField form={form} name="direccion" label="Dirección / domicilio" placeholder="Ej.: Av. Militar 1707, Lince" />
          </Seccion>
        </div>

        <CardFooter className="flex-col-reverse items-stretch gap-2 sm:flex-row sm:justify-end">
          {!existente && (
            <Button type="button" size="lg" variant="outline" disabled={ocupado} onClick={guardar(false)}>
              Guardar cliente
            </Button>
          )}
          <Button type="submit" size="lg" disabled={ocupado}>
            {form.formState.isSubmitting && <Loader2Icon className="animate-spin" />}
            {existente ? 'Continuar a la cita' : 'Guardar y generar cita'}
          </Button>
        </CardFooter>
      </Card>
    </form>
  )
}

/** Bloque del formulario: título a la izquierda y campos a la derecha (apilado en pantallas chicas). */
function Seccion({ titulo, descripcion, children }: { titulo: string; descripcion: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 p-5 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10 lg:p-8">
      <div className="space-y-1">
        <h3 className="text-base font-medium">{titulo}</h3>
        <p className="text-sm text-muted-foreground">{descripcion}</p>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  )
}
