import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react'
import { authService } from '@/services/auth.service'
import type { Usuario } from '@/types'

interface AuthContextValue {
  usuario: Usuario | null
  login: (usuario: string, clave: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)
const SESSION_KEY = 'lumed_session'

function leerSesion(): Usuario | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as Usuario) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(leerSesion)

  const login = useCallback(async (u: string, clave: string) => {
    const res = await authService.login(u, clave)
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(res))
    setUsuario(res)
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY)
    setUsuario(null)
  }, [])

  const value = useMemo(() => ({ usuario, login, logout }), [usuario, login, logout])
  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth() {
  const ctx = use(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
