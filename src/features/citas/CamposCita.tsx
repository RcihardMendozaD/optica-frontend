import { useEffect } from 'react'
import { type UseFormReturn, useWatch } from 'react-hook-form'
import { DatePickerField } from '@/components/shared/DatePickerField'
import { SelectField } from '@/components/shared/form-fields'
import { Field, FieldError, FieldLegend, FieldSet } from '@/components/ui/field'
import { type CitaValues, MOTIVOS } from '@/features/citas/cita-schema'
import { turnosLibres } from '@/features/citas/horario'
import { SelectorTurno } from '@/features/citas/SelectorTurno'
import { hoy, parseIsoDate } from '@/lib/format'
import type { CitaDetalle } from '@/types'

interface Props {
  form: UseFormReturn<CitaValues>
  /** Agenda completa, para ofrecer solo los turnos libres; undefined mientras se carga */
  citas?: CitaDetalle[]
  /** Cita que se está editando: su propia hora sigue disponible */
  actual?: CitaDetalle
}

/** Fecha, motivo y turno de una cita: los comparten la creación y la edición. */
export function CamposCita({ form, citas, actual }: Props) {
  const [fecha, hora] = useWatch({ control: form.control, name: ['fecha', 'hora'] })
  const turnos = citas && turnosLibres(fecha, citas, actual)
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
          <SelectorTurno turnos={turnos} value={hora} onChange={(h) => form.setValue('hora', h, { shouldValidate: true, shouldDirty: true })} />
          <FieldError errors={[errorHora]} />
        </Field>
      </FieldSet>
    </>
  )
}
