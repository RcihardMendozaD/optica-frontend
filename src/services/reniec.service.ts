import type { PersonaReniec } from '@/types'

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
 */
export async function consultarDni(dni: string): Promise<PersonaReniec> {
  const res = await fetch(`/api/factiliza/dni/info/${encodeURIComponent(dni)}`).catch(() => null)
  const json = (await res?.json().catch(() => null)) as FactilizaRespuesta | null
  if (res?.status === 404) throw new Error('No se encontraron datos para este DNI. Complétalos manualmente.')
  if (!res?.ok || !json?.success || !json.data) {
    throw new Error('No se pudo consultar RENIEC. Completa los datos manualmente.')
  }
  const d = json.data
  return {
    numero: d.numero,
    nombres: d.nombres,
    apellidoPaterno: d.apellido_paterno,
    apellidoMaterno: d.apellido_materno,
    direccion: d.direccion_completa || d.direccion,
  }
}
