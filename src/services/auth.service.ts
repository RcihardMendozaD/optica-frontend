import { api } from '@/services/http'
import type { Sesion } from '@/types'

export const authService = {
  /** POST /auth/login → usuario y token */
  login(usuario: string, clave: string): Promise<Sesion> {
    return api.post('/auth/login', { usuario, clave })
  },
}
