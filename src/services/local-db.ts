import { API_URL, notifyDataChange } from '@/services/http'
import type { Lensometria, MedicamentoRecetado, OrdenTrabajo, Receta, ResultadoOptica } from '@/types'

/**
 * Datos que optica-backend todavía no guarda: medicamentos recetados y órdenes de
 * laboratorio. Viven solo en el localStorage de este navegador,
 * enlazados por id a las citas y los clientes reales.
 */
export interface AtencionLocal {
  /** Solo lectura: refracciones registradas antes de que existiera su API */
  receta?: Receta
  lensometria?: Lensometria
  medicamentos?: MedicamentoRecetado[]
  /** Solo lectura: resultados registrados antes de que existiera su API */
  resultadoOptica?: ResultadoOptica
}

interface LocalDb {
  /** Por id de cita */
  atenciones: Record<string, AtencionLocal>
  ordenes: OrdenTrabajo[]
}

// Una clave por API: los ids de una base no se mezclan con los de otra
const STORAGE_KEY = `lumed_local_v1:${API_URL}`

export function leerLocal(): LocalDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as LocalDb
  } catch {
    /* datos corruptos: se empieza de cero */
  }
  return { atenciones: {}, ordenes: [] }
}

/** Lee, modifica y guarda de una vez, para no pisar lo que haya escrito otra pestaña. */
export function modificarLocal(cambiar: (db: LocalDb) => void) {
  const db = leerLocal()
  cambiar(db)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  notifyDataChange()
}

export function nextId(prefix: string, ids: string[], pad = 3): string {
  const max = ids.reduce((acc, id) => Math.max(acc, Number(id.replace(/\D/g, '')) || 0), 0)
  return `${prefix}-${String(max + 1).padStart(pad, '0')}`
}
