import { api, USE_MOCKS } from '@/services/http'
import { respond } from '@/services/mock-db'
import type { Usuario } from '@/types'

/** Credenciales de prueba (las mismas del HTML original) */
export const CREDENCIALES_DEMO = { usuario: 'lumed', clave: 'lumed2026' }

export const authService = {
  /** POST /auth/login */
  async login(usuario: string, clave: string): Promise<Usuario> {
    if (!USE_MOCKS) return api.post('/auth/login', { usuario, clave })
    if (usuario !== CREDENCIALES_DEMO.usuario || clave !== CREDENCIALES_DEMO.clave) {
      await respond(null, 400)
      throw new Error('Usuario o contraseña incorrectos.')
    }
    return respond({ usuario, nombre: 'Recepción LUMED', rol: 'Administrador' }, 400)
  },
}
