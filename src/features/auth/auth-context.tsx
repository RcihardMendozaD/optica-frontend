import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authService } from '@/services/auth.service'
import { guardarSesion, leerSesion, onSesionChange } from '@/services/sesion'
import type { Usuario } from '@/types'

interface AuthContextValue {
  usuario: Usuario | null
  login: (usuario: string, clave: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(leerSesion)

  // También cambia desde http.ts, cuando la API rechaza el token
  useEffect(() => onSesionChange(setUsuario), [])

  const login = useCallback(async (u: string, clave: string) => guardarSesion(await authService.login(u, clave)), [])
  const logout = useCallback(() => guardarSesion(null), [])

  const value = useMemo(() => ({ usuario, login, logout }), [usuario, login, logout])
  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth() {
  const ctx = use(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
