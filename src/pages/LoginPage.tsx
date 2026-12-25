import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2Icon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router'
import { z } from 'zod'
import { ModeToggle } from '@/components/layout/ModeToggle'
import { TextField } from '@/components/shared/form-fields'
import { CLINICA, LumedLogo } from '@/components/shared/LumedLogo'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { useAuth } from '@/features/auth/auth-context'
import { CREDENCIALES_DEMO } from '@/services/auth.service'
import { USE_MOCKS } from '@/services/http'

const schema = z.object({
  usuario: z.string().trim().min(1, 'Ingresa tu usuario'),
  clave: z.string().min(1, 'Ingresa tu contraseña'),
})
type Values = z.infer<typeof schema>

export function LoginPage() {
  const { usuario, login } = useAuth()
  const navigate = useNavigate()
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { usuario: '', clave: '' } })

  if (usuario) return <Navigate to="/admision" replace />

  async function onSubmit(v: Values) {
    try {
      await login(v.usuario, v.clave)
      navigate('/admision', { replace: true })
    } catch (err) {
      form.setError('root', { message: err instanceof Error ? err.message : 'No se pudo iniciar sesión.' })
    }
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <div className="absolute top-4 right-4">
        <ModeToggle />
      </div>
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="items-center justify-items-center gap-3 pt-4 text-center">
          <LumedLogo className="[&_svg]:size-11" />
          <CardDescription>
            {CLINICA.direccion} · Contacto: {CLINICA.contacto}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              <TextField form={form} name="usuario" label="Usuario" placeholder="Ingresa tu usuario" autoComplete="username" />
              <TextField form={form} name="clave" label="Contraseña" type="password" placeholder="••••••••" autoComplete="current-password" />
              {form.formState.errors.root && (
                <Alert variant="destructive">
                  <AlertDescription>{form.formState.errors.root.message}</AlertDescription>
                </Alert>
              )}
              <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2Icon className="animate-spin" />}
                Iniciar sesión
              </Button>
            </FieldGroup>
          </form>

          {USE_MOCKS && (
            <div className="mt-6 flex items-center justify-between gap-2 rounded-lg border bg-muted/50 p-3 text-xs">
              <span className="text-muted-foreground">
                Acceso de prueba: <code className="rounded border bg-background px-1.5 py-0.5">{CREDENCIALES_DEMO.usuario}</code> /{' '}
                <code className="rounded border bg-background px-1.5 py-0.5">{CREDENCIALES_DEMO.clave}</code>
              </span>
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={() => form.reset({ usuario: CREDENCIALES_DEMO.usuario, clave: CREDENCIALES_DEMO.clave })}
              >
                Autocompletar
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
