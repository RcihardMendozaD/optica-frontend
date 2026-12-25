import {
  ClipboardListIcon,
  EyeIcon,
  FileTextIcon,
  GlassesIcon,
  IdCardIcon,
  type LucideIcon,
  MessageSquareTextIcon,
  PillIcon,
  PlusCircleIcon,
  PrinterIcon,
  ShieldAlertIcon,
  SignatureIcon,
  StethoscopeIcon,
  TriangleAlertIcon,
} from 'lucide-react'
import { type ReactNode, useRef, useState } from 'react'
import { useFieldArray, useForm, type UseFormReturn } from 'react-hook-form'
import { toast } from 'sonner'
import { SelectField, TextareaField, TextField } from '@/components/shared/form-fields'
import { PrintDialog } from '@/components/shared/PrintDialog'
import { RefraccionTable } from '@/components/shared/RefraccionTable'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { CIE10, CPMS } from '@/features/oftalmologia/catalogos'
import { ExamenFisico } from '@/features/oftalmologia/ExamenFisico'
import { HistoriaClinicaDoc, RecetaMedicaDoc, SolicitudProcedimientosDoc } from '@/features/oftalmologia/hc-docs'
import { type HistoriaClinicaValues, hcInicial } from '@/features/oftalmologia/hc-schema'
import { SignaturePad, type SignaturePadHandle } from '@/features/oftalmologia/SignaturePad'
import { formatFecha } from '@/lib/format'
import { citasService } from '@/services/citas.service'
import type { CitaDetalle, EstadoCita } from '@/types'

type Documento = 'hc' | 'receta' | 'procedimientos'

const DESTINOS: { estado: EstadoCita; label: string; variant: 'default' | 'secondary' | 'outline' }[] = [
  { estado: 'optica', label: 'Pasa a Óptica', variant: 'default' },
  { estado: 'optometria', label: 'Regresa a Optometría', variant: 'secondary' },
  { estado: 'control', label: 'Cita control', variant: 'outline' },
  { estado: 'alta', label: 'Alta', variant: 'outline' },
]

function Seccion({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2.5 rounded-r-md border-l-4 border-primary bg-accent/60 px-3 py-2">
        <Icon className="size-4 text-primary" />
        <h3 className="text-sm font-semibold tracking-wide uppercase">{title}</h3>
      </div>
      {children}
    </section>
  )
}

function ListaNumerada({
  form,
  name,
  placeholder,
  agregar,
  listId,
}: {
  form: UseFormReturn<HistoriaClinicaValues>
  name: 'indicaciones' | 'procedimientos'
  placeholder: string
  agregar: string
  listId?: string
}) {
  const { fields, append } = useFieldArray({ control: form.control, name })
  return (
    <div className="space-y-2">
      {fields.map((f, i) => (
        <div key={f.id} className="flex items-center gap-2.5">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full border bg-card text-xs font-semibold">{i + 1}</span>
          <Input list={listId} placeholder={`${placeholder} ${i + 1}…`} aria-label={`${placeholder} ${i + 1}`} {...form.register(`${name}.${i}.texto`)} />
        </div>
      ))}
      <Button type="button" variant="ghost" size="sm" className="text-primary" onClick={() => append({ texto: '' }, { shouldFocus: true })}>
        <PlusCircleIcon /> {agregar}
      </Button>
    </div>
  )
}

interface HistoriaClinicaFormProps {
  cita: CitaDetalle
  onDerivado: () => void
}

/**
 * Historia clínica oftalmológica en MODO VOLÁTIL: nada de lo escrito aquí se
 * guarda. Al elegir el destino del paciente, el formulario se descarta.
 * (El componente se monta con key = cita.id, así cada paciente empieza limpio.)
 */
export function HistoriaClinicaForm({ cita, onDerivado }: HistoriaClinicaFormProps) {
  const form = useForm<HistoriaClinicaValues>({ defaultValues: hcInicial(cita) })
  const diagnosticos = useFieldArray({ control: form.control, name: 'diagnosticos' })
  const firmaRef = useRef<SignaturePadHandle>(null)
  const [documento, setDocumento] = useState<Documento | null>(null)
  const [snapshot, setSnapshot] = useState<{ v: HistoriaClinicaValues; firma: string | null } | null>(null)
  const [derivando, setDerivando] = useState<EstadoCita | null>(null)

  const abrirDocumento = (doc: Documento) => {
    setSnapshot({ v: form.getValues(), firma: firmaRef.current?.toDataUrl() ?? null })
    setDocumento(doc)
  }

  async function derivar(estado: EstadoCita) {
    setDerivando(estado)
    try {
      await citasService.cambiarEstado(cita.id, estado)
      firmaRef.current?.clear()
      toast.warning(`Paciente derivado: ${DESTINOS.find((d) => d.estado === estado)?.label}. La evaluación clínica se borró de la memoria.`)
      onDerivado()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo derivar al paciente.')
      setDerivando(null)
    }
  }

  const sincronizarCie10 = (i: number, campo: 'descripcion' | 'codigo', valor: string) => {
    const v = valor.trim().toLowerCase()
    const match = CIE10.find((d) => d[campo].toLowerCase() === v)
    if (!match) return
    const otro = campo === 'descripcion' ? 'codigo' : 'descripcion'
    form.setValue(`diagnosticos.${i}.${otro}`, match[otro])
  }

  const titulos: Record<Documento, string> = {
    hc: 'Historia clínica oftalmológica',
    receta: 'Receta médica oftalmológica',
    procedimientos: 'Solicitud de procedimientos',
  }

  return (
    <div className="space-y-4">
      <Alert className="border-warning/40 bg-warning/10">
        <TriangleAlertIcon className="text-warning" />
        <AlertTitle>Modo volátil activo</AlertTitle>
        <AlertDescription>
          Esta evaluación oftalmológica no se guarda en ningún lado. Al elegir el destino del paciente, todos los datos clínicos
          (anamnesis, examen físico, CIE-10, plan, procedimientos y firma) se borran de la memoria. Imprime lo que necesites antes.
        </AlertDescription>
      </Alert>

      <Card className="py-3">
        <CardContent className="flex flex-wrap items-center justify-between gap-2 px-3">
          <span className="px-1 text-sm font-medium text-muted-foreground">Impresión (A4)</span>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => abrirDocumento('receta')}>
              <PillIcon /> Receta médica
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => abrirDocumento('procedimientos')}>
              <FileTextIcon /> Solicitud de procedimiento
            </Button>
            <Button type="button" size="sm" onClick={() => abrirDocumento('hc')}>
              <PrinterIcon /> Historia clínica
            </Button>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={(e) => e.preventDefault()}>
        <Card className="gap-0 overflow-hidden py-0">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-primary px-6 py-5 text-primary-foreground">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Historia clínica oftalmológica</h2>
              <p className="text-sm opacity-80">
                {cita.cliente.nombres} {cita.cliente.apellidos} · Cita del {formatFecha(cita.fecha)}
              </p>
            </div>
            <div className="rounded-md border border-white/20 bg-white/10 px-3 py-2">
              <label htmlFor="fecha-atencion" className="block text-[10px] font-semibold tracking-wider uppercase opacity-80">
                Fecha de atención
              </label>
              <input id="fecha-atencion" type="date" className="bg-transparent text-sm font-semibold [color-scheme:dark] focus:outline-none" {...form.register('fechaAtencion')} />
            </div>
          </div>

          <CardContent className="space-y-8 p-4 sm:p-6">
            <Seccion icon={IdCardIcon} title="Datos de filiación (precargados)">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <TextField form={form} name="paciente.nombre" label="Apellidos y nombres" className="sm:col-span-2" />
                <TextField form={form} name="paciente.documento" label="DNI / documento" />
                <TextField form={form} name="paciente.numeroHistoria" label="N° historia clínica" />
                <TextField form={form} name="paciente.edad" label="Edad" />
                <SelectField form={form} name="paciente.sexo" label="Sexo" options={['Masculino', 'Femenino']} />
                <TextField form={form} name="paciente.telefono" label="Teléfono / celular" />
                <TextField form={form} name="paciente.ocupacion" label="Ocupación" />
              </div>
            </Seccion>

            <Seccion icon={GlassesIcon} title="Refracción subjetiva (precargada de Optometría)">
              <RefraccionTable
                renderOjo={(ojo, campo) => (
                  <Input
                    aria-label={`${ojo.toUpperCase()} ${campo}`}
                    className="h-8 text-center tabular-nums"
                    {...form.register(`rx.${ojo}.${campo}`)}
                  />
                )}
                renderDp={() => <Input aria-label="DIP" className="h-10 text-center font-semibold" {...form.register('rx.distanciaPupilar')} />}
                renderIntermedia={() => <Input aria-label="Intermedia" className="h-8 text-center" {...form.register('rx.intermedia')} />}
                renderCerca={() => <Input aria-label="Cerca" className="h-8 text-center" {...form.register('rx.cerca')} />}
              />
            </Seccion>

            <Seccion icon={MessageSquareTextIcon} title="I. Anamnesis">
              <div className="grid gap-4 md:grid-cols-2">
                <TextareaField
                  form={form}
                  name="anamnesis.motivo"
                  label="Motivo de consulta"
                  rows={2}
                  placeholder="Motivo principal de la consulta y tiempo de enfermedad…"
                  className="md:col-span-2"
                />
                <TextareaField form={form} name="anamnesis.patologicos" label="Antecedentes patológicos" rows={2} placeholder="HTA, diabetes mellitus, glaucoma, etc." />
                <TextareaField form={form} name="anamnesis.quirurgicos" label="Antecedentes quirúrgicos" rows={2} placeholder="Cirugías oculares o sistémicas previas…" />
                <TextareaField
                  form={form}
                  name="anamnesis.rams"
                  label={<span className="text-destructive">RAMs (reacciones adversas a medicamentos)</span>}
                  rows={2}
                  placeholder="Niega / especificar alergias…"
                  className="md:col-span-2 [&_textarea]:border-destructive/30 [&_textarea]:bg-destructive/5"
                />
              </div>
            </Seccion>

            <Seccion icon={EyeIcon} title="II. Examen físico oftalmológico">
              <ExamenFisico form={form} />
            </Seccion>

            <Seccion icon={StethoscopeIcon} title="III. Diagnósticos (CIE-10)">
              <datalist id="cie10-desc">
                {CIE10.map((d) => <option key={d.codigo} value={d.descripcion} />)}
              </datalist>
              <datalist id="cie10-cod">
                {CIE10.map((d) => <option key={d.codigo} value={d.codigo} />)}
              </datalist>
              <div className="space-y-2">
                {diagnosticos.fields.map((f, i) => (
                  <div key={f.id} className="grid grid-cols-[auto_1fr_7rem] items-center gap-2">
                    <span className="flex size-6 items-center justify-center rounded-full border border-primary/30 bg-accent text-xs font-semibold text-primary">{i + 1}</span>
                    <Input
                      list="cie10-desc"
                      placeholder={`Diagnóstico ${i + 1}…`}
                      aria-label={`Diagnóstico ${i + 1}`}
                      {...form.register(`diagnosticos.${i}.descripcion`, { onChange: (e) => sincronizarCie10(i, 'descripcion', e.target.value) })}
                    />
                    <Input
                      list="cie10-cod"
                      placeholder="CIE-10"
                      aria-label={`Código CIE-10 del diagnóstico ${i + 1}`}
                      className="text-center font-mono uppercase"
                      {...form.register(`diagnosticos.${i}.codigo`, { onChange: (e) => sincronizarCie10(i, 'codigo', e.target.value) })}
                    />
                  </div>
                ))}
              </div>
              <Button type="button" variant="ghost" size="sm" className="text-primary" onClick={() => diagnosticos.append({ descripcion: '', codigo: '' }, { shouldFocus: true })}>
                <PlusCircleIcon /> Agregar diagnóstico adicional
              </Button>
            </Seccion>

            <Seccion icon={ClipboardListIcon} title="IV. Plan de trabajo">
              <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
                <h4 className="flex items-center gap-2 text-sm font-semibold">
                  <PillIcon className="size-4 text-primary" /> a) Indicaciones médicas
                </h4>
                <ListaNumerada form={form} name="indicaciones" placeholder="Indicación (colirio, dosis, frecuencia, control)" agregar="Agregar indicación adicional" />
              </div>
              <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
                <datalist id="cpms">
                  {CPMS.map((p) => <option key={p} value={p} />)}
                </datalist>
                <h4 className="flex items-center gap-2 text-sm font-semibold">
                  <FileTextIcon className="size-4 text-primary" /> b) Procedimientos / exámenes auxiliares (catálogo CPMS)
                </h4>
                <ListaNumerada form={form} name="procedimientos" placeholder="Procedimiento (CPMS)" agregar="Agregar procedimiento adicional" listId="cpms" />
              </div>
            </Seccion>

            <Seccion icon={SignatureIcon} title="V. Firma del profesional">
              <SignaturePad ref={firmaRef} />
            </Seccion>

            <Separator />

            <div className="space-y-3">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <ShieldAlertIcon className="size-4 text-warning" />
                Elige el destino del paciente (borra esta evaluación clínica de la memoria):
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {DESTINOS.map((d) => (
                  <Button key={d.estado} type="button" size="lg" variant={d.variant} disabled={!!derivando} onClick={() => derivar(d.estado)}>
                    {d.label}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </form>

      <PrintDialog open={!!documento} onOpenChange={(o) => !o && setDocumento(null)} title={documento ? titulos[documento] : ''} formato="A4">
        {snapshot && documento === 'hc' && <HistoriaClinicaDoc v={snapshot.v} firma={snapshot.firma} />}
        {snapshot && documento === 'receta' && <RecetaMedicaDoc v={snapshot.v} />}
        {snapshot && documento === 'procedimientos' && <SolicitudProcedimientosDoc v={snapshot.v} />}
      </PrintDialog>
    </div>
  )
}
