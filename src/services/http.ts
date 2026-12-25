/**
 * Cliente HTTP para la futura API REST (Spring Boot).
 *
 * Mientras VITE_USE_MOCKS no sea "false", los servicios responden con datos
 * de prueba (src/services/mock-db.ts). Para conectar el backend:
 *   VITE_USE_MOCKS=false
 *   VITE_API_URL=http://localhost:8080/api
 */
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api'

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...init.headers },
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null
    throw new ApiError(res.status, body?.message ?? `Error ${res.status} en ${path}`)
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}

export const api = {
  get: <T>(path: string) => http<T>(path),
  post: <T>(path: string, body: unknown) => http<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => http<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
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
