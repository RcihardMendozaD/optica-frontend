import type { ComponentProps, ReactNode } from 'react'
import { Controller, type FieldValues, type Path, type UseFormReturn } from 'react-hook-form'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

/**
 * Campos de formulario: componen Field de shadcn/ui con react-hook-form.
 * El error de validación (zod) se muestra debajo de cada campo.
 */

interface BaseProps<T extends FieldValues> {
  form: UseFormReturn<T>
  name: Path<T>
  label: ReactNode
  description?: ReactNode
  className?: string
}

export function TextField<T extends FieldValues>({
  form,
  name,
  label,
  description,
  className,
  ...inputProps
}: BaseProps<T> & Omit<ComponentProps<'input'>, 'name' | 'form'>) {
  const { error } = form.getFieldState(name, form.formState)
  const id = `f-${name}`
  return (
    <Field data-invalid={!!error} className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input id={id} aria-invalid={!!error} {...inputProps} {...form.register(name)} />
      {description && !error && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={[error]} />
    </Field>
  )
}

export function TextareaField<T extends FieldValues>({
  form,
  name,
  label,
  className,
  ...props
}: BaseProps<T> & Omit<ComponentProps<'textarea'>, 'name' | 'form'>) {
  const { error } = form.getFieldState(name, form.formState)
  const id = `f-${name}`
  return (
    <Field data-invalid={!!error} className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea id={id} aria-invalid={!!error} {...props} {...form.register(name)} />
      <FieldError errors={[error]} />
    </Field>
  )
}

export interface Opcion {
  value: string
  label: string
}

export function SelectField<T extends FieldValues>({
  form,
  name,
  label,
  options,
  placeholder = 'Seleccionar',
  className,
  disabled,
}: BaseProps<T> & { options: readonly Opcion[] | readonly string[]; placeholder?: string; disabled?: boolean }) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  const id = `f-${name}`
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={!!fieldState.error} className={className}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={disabled}>
            <SelectTrigger id={id} aria-invalid={!!fieldState.error} className="w-full" onBlur={field.onBlur}>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {opts.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}
