import { useNavigate, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/shared/PageHeader'
import { ClienteForm } from '@/features/clientes/ClienteForm'

export function RegistroClientePage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const documento = params.get('documento') ?? ''

  return (
    // Ocupa todo el alto visible: descuenta el encabezado (4rem) y el padding de main
    <div className="flex min-h-[calc(100svh-6rem)] flex-col sm:min-h-[calc(100svh-7rem)]">
      <PageHeader title="Registro de cliente" description="Registra al cliente. Si ya existe, puedes corregir sus datos al generarle una cita." />
      <ClienteForm key={documento} documentoInicial={documento} onGenerarCita={(c, cambios) => navigate(`/admision?cliente=${encodeURIComponent(c.id)}`, { state: { cambios } })} />
    </div>
  )
}
