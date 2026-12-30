import { toast } from 'sonner'
import { guardarSesion, leerSesion } from '@/services/sesion'

/** Cliente HTTP de optica-backend (FastAPI). */
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/+$/, '')

export class ApiError extends Error {
  /** Código HTTP; 0 si no hubo respuesta del servidor */
  readonly status: number
  /** Campo `detail` de la respuesta; en los errores de NubeFacT trae código y sugerencia */
  readonly detail: unknown
  constructor(status: number, message: string, detail?: unknown) {
    super(message)
    this.status = status
    this.detail = detail
  }
}

export async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = leerSesion()?.token
  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...init.headers,
      },
    })
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor. Revisa que la API esté encendida.')
  }
  if (!res.ok) {
    // Token vencido o usuario desactivado: se cierra la sesión (una sola vez, aunque fallen varias peticiones)
    if (res.status === 401 && token && leerSesion()?.token === token) {
      guardarSesion(null)
      toast.error('Tu sesión venció. Inicia sesión de nuevo.')
    }
    const body = (await res.json().catch(() => null)) as { message?: string; detail?: unknown } | null
    throw new ApiError(res.status, body?.message ?? `Error ${res.status} en ${path}`, body?.detail)
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}

export const api = {
  get: <T>(path: string) => http<T>(path),
  post: <T>(path: string, body: unknown) => http<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => http<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path: string) => http<void>(path, { method: 'DELETE' }),
  patch: <T>(path: string, body: unknown) => http<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
}

// ---- Aviso de cambios: las vistas se recargan cuando un servicio modifica datos ----
type Listener = () => void
const listeners = new Set<Listener>()

export function onDataChange(fn: Listener): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function notifyDataChange() {
  listeners.forEach((fn) => fn())
}
