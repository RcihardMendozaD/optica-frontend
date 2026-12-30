import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/features/auth/auth-context'
import { esAdmin } from '@/lib/permisos'

/** Páginas del administrador: a los demás los lleva a Admisión. */
export function SoloAdmin() {
  const { usuario } = useAuth()
  return esAdmin(usuario) ? <Outlet /> : <Navigate to="/admision" replace />
}
