import type { Sesion } from '@/types'

/** Sesión del usuario (con su token). Dura lo que la pestaña del navegador. */
const SESSION_KEY = 'lumed_session'

type Listener = (sesion: Sesion | null) => void
const listeners = new Set<Listener>()

export function leerSesion(): Sesion | null {
  try {
    const sesion = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null') as Sesion | null
    // Las sesiones del antiguo modo de prueba no tienen token: hay que volver a entrar
    return sesion?.token ? sesion : null
  } catch {
    return null
  }
}

export function guardarSesion(sesion: Sesion | null) {
  if (sesion) sessionStorage.setItem(SESSION_KEY, JSON.stringify(sesion))
  else sessionStorage.removeItem(SESSION_KEY)
  listeners.forEach((fn) => fn(sesion))
}

export function onSesionChange(fn: Listener): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
