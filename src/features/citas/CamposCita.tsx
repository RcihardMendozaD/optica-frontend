import { useEffect } from 'react'
import { type UseFormReturn, useWatch } from 'react-hook-form'
import { DatePickerField } from '@/components/shared/DatePickerField'
import { SelectField } from '@/components/shared/form-fields'
import { Field, FieldError, FieldLegend, FieldSet } from '@/components/ui/field'
import { type CitaValues, MOTIVOS } from '@/features/citas/cita-schema'
import { esModificable, otraCitaDelDia, turnosLibres } from '@/features/citas/horario'
import { SelectorTurno } from '@/features/citas/SelectorTurno'
import { useQuery } from '@/hooks/use-query'
import { formatFecha, hoy, parseIsoDate } from '@/lib/format'
import { horarioService } from '@/services/horario.service'
import type { CitaDetalle } from '@/types'

interface Props {
  form: UseFormReturn<CitaValues>
  clienteId: string
  /** Agenda completa, para ofrecer solo los turnos libres; undefined mientras se carga */
  citas?: CitaDetalle[]
  /** Cita que se está editando: su propia hora sigue disponible */
  actual?: CitaDetalle
}

/** Fecha, motivo y turno de una cita: los comparten la creación, la edición y el control. */
export function CamposCita({ form, clienteId, citas, actual }: Props) {
  const [fecha, hora] = useWatch({ control: form.control, name: ['fecha', 'hora'] })
  const { data: horario } = useQuery(() => horarioService.obtener())
  const otra = citas && otraCitaDelDia(clienteId, fecha, citas, actual)
  const turnos = otra ? [] : citas && horario && turnosLibres(fecha, citas, horario, actual)
  const errorHora = form.formState.errors.hora

  // Al cambiar de día, o si alguien ocupó el turno elegido, hay que elegir otro
  const elegidaOcupada = !!hora && !!turnos && !turnos.includes(hora)
  useEffect(() => {
    if (elegidaOcupada) form.setValue('hora', '', { shouldDirty: true })
  }, [elegidaOcupada, form])

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <DatePickerField form={form} name="fecha" label="Fecha de cita" minDate={parseIsoDate(hoy())} />
        <SelectField form={form} name="motivo" label="Motivo de consulta" options={MOTIVOS} />
      </div>
      <FieldSet>
        <FieldLegend variant="label">Horas libres</FieldLegend>
        <Field data-invalid={!!errorHora}>
          {otra ? (
            <p role="status" className="rounded-lg border border-dashed p-4 text-sm">
              <span className="font-medium">
                Este paciente ya tiene una cita el {formatFecha(fecha)} a las {otra.hora}.
              </span>{' '}
              <span className="text-muted-foreground">
                {esModificable(otra) ? 'Solo puede tener una por día: cámbiale la hora o cancélala, o elige otra fecha.' : 'Solo puede tener una por día: elige otra fecha.'}
              </span>
            </p>
          ) : fecha ? (
            <SelectorTurno turnos={turnos} value={hora} onChange={(h) => form.setValue('hora', h, { shouldValidate: true, shouldDirty: true })} />
          ) : (
            <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Elige primero la fecha.</p>
          )}
          <FieldError errors={[errorHora]} />
        </Field>
      </FieldSet>
    </>
  )
}
