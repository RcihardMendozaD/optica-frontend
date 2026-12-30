import { Navigate, Outlet } from 'react-router'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { Header } from '@/components/layout/Header'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { useAuth } from '@/features/auth/auth-context'
import { AlertaCita } from '@/features/citas/AlertaCita'
import { useQuery } from '@/hooks/use-query'
import { citasService } from '@/services/citas.service'

export function MainLayout() {
  const { usuario } = useAuth()
  return usuario ? <Panel /> : <Navigate to="/login" replace />
}

function Panel() {
  // Para los contadores del menú y el aviso de citas
  const { data: citas } = useQuery(() => citasService.listar(), [], 60_000)

  return (
    <SidebarProvider>
      <AppSidebar citas={citas} />
      <SidebarInset className="min-w-0">
        <Header />
        <main className="w-full flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </SidebarInset>
      <AlertaCita citas={citas} />
    </SidebarProvider>
  )
}
