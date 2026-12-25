import { mockCitas, mockClientes, mockOrdenes, mockProductos, mockRecetas, mockVentas } from '@/lib/mock-data'
import { notifyDataChange } from '@/services/http'
import type { Cita, Cliente, OrdenTrabajo, Producto, Receta, Venta } from '@/types'

/**
 * "Base de datos" en memoria para el modo mock. Se guarda en localStorage
 * para que los cambios sobrevivan a una recarga de la página.
 */
interface Db {
  clientes: Cliente[]
  citas: Cita[]
  recetas: Receta[]
  productos: Producto[]
  ordenes: OrdenTrabajo[]
  ventas: Venta[]
}

const STORAGE_KEY = 'lumed_mock_db_v1'

function seed(): Db {
  return structuredClone({
    clientes: mockClientes,
    citas: mockCitas,
    recetas: mockRecetas,
    productos: mockProductos,
    ordenes: mockOrdenes,
    ventas: mockVentas,
  })
}

function load(): Db {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Db
  } catch {
    /* datos corruptos: se vuelve a la semilla */
  }
  return seed()
}

export const db: Db = load()

export function commit() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  notifyDataChange()
}

export function resetMockDb() {
  Object.assign(db, seed())
  commit()
}

/** Simula la latencia de red y devuelve una copia (como haría una API real). */
export function respond<T>(data: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), ms))
}

export function nextId(prefix: string, items: { id: string }[], pad = 3): string {
  const max = items.reduce((acc, it) => {
    const n = Number(it.id.replace(/\D/g, ''))
    return Number.isFinite(n) && n > acc ? n : acc
  }, 0)
  return `${prefix}-${String(max + 1).padStart(pad, '0')}`
}

export function notFound(entity: string, id: string): never {
  throw new Error(`${entity} ${id} no encontrado`)
}
