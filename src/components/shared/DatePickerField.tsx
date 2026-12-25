import { CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import { es } from 'react-day-picker/locale'
import { Controller, type FieldValues, type Path, type UseFormReturn } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { formatFecha, parseIsoDate, toIsoDate } from '@/lib/format'
import { cn } from '@/lib/utils'

interface DatePickerFieldProps<T extends FieldValues> {
  form: UseFormReturn<T>
  name: Path<T>
  label: string
  /** Fechas anteriores a esta no se pueden elegir */
  minDate?: Date
}

/** Selector de fecha (Popover + Calendar). Guarda la fecha como "yyyy-MM-dd". */
export function DatePickerField<T extends FieldValues>({ form, name, label, minDate }: DatePickerFieldProps<T>) {
  const [open, setOpen] = useState(false)
  const id = `f-${name}`

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={!!fieldState.error}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                id={id}
                type="button"
                variant="outline"
                aria-invalid={!!fieldState.error}
                className={cn('w-full justify-between font-normal', !field.value && 'text-muted-foreground')}
              >
                {field.value ? formatFecha(field.value) : 'Elegir fecha'}
                <CalendarIcon className="text-muted-foreground" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                locale={es}
                selected={field.value ? parseIsoDate(field.value) : undefined}
                defaultMonth={field.value ? parseIsoDate(field.value) : undefined}
                disabled={minDate ? { before: minDate } : undefined}
                onSelect={(d) => {
                  if (d) field.onChange(toIsoDate(d))
                  setOpen(false)
                }}
              />
            </PopoverContent>
          </Popover>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}
