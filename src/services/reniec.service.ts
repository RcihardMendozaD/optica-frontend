import { mockReniec } from '@/lib/mock-data'
import type { PersonaReniec } from '@/types'

export interface ResultadoReniec {
  persona: PersonaReniec
  /** "api": datos reales de Factiliza; "mock": respaldo local de prueba */
  origen: 'api' | 'mock'
}

interface FactilizaRespuesta {
  success: boolean
  message?: string
  data?: {
    numero: string
    nombres: string
    apellido_paterno: string
    apellido_materno: string
    direccion_completa?: string
    direccion?: string
  }
}

/**
 * Consulta un DNI en RENIEC a través de Factiliza.
 * La petición pasa por el proxy de Vite (/api/factiliza), que añade el token
 * desde .env.local, así el token nunca llega al navegador.
 * Si la API falla, se intenta con los datos de prueba locales.
 */
export async function consultarDni(dni: string): Promise<ResultadoReniec> {
  try {
    const res = await fetch(`/api/factiliza/dni/info/${encodeURIComponent(dni)}`)
    const json = (await res.json().catch(() => null)) as FactilizaRespuesta | null
    if (res.ok && json?.success && json.data) {
      const d = json.data
      return {
        origen: 'api',
        persona: {
          numero: d.numero,
          nombres: d.nombres,
          apellidoPaterno: d.apellido_paterno,
          apellidoMaterno: d.apellido_materno,
          direccion: d.direccion_completa || d.direccion,
        },
      }
    }
    if (res.status === 404) throw new Error('No se encontraron datos para este DNI.')
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('No se encontraron')) {
      if (!mockReniec[dni]) throw err
    }
  }

  const local = mockReniec[dni]
  if (!local) throw new Error('No se pudo consultar RENIEC. Completa los datos manualmente.')
  const [apellidoPaterno = '', ...resto] = local.apellidos.split(' ')
  return {
    origen: 'mock',
    persona: {
      numero: dni,
      nombres: local.nombres,
      apellidoPaterno,
      apellidoMaterno: resto.join(' '),
      direccion: local.direccion,
    },
  }
}
