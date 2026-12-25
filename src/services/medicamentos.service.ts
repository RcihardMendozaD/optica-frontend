import { ApiError } from '@/services/http'
import type { Medicamento } from '@/types'

let catalogo: Promise<Medicamento[]> | null = null

async function descargar(): Promise<Medicamento[]> {
  const res = await fetch('/api/catalogo/productos', { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new ApiError(res.status, `Error ${res.status} al cargar los medicamentos`)
  return (await res.json()) as Medicamento[]
}

export const medicamentosService = {
  /**
   * Catálogo real completo (optica-backend). No tiene modo mock.
   * Se descarga una sola vez por sesión y se filtra en memoria; la función
   * api/catalogo/productos.ts junta las páginas del backend y las cachea.
   */
  catalogo(): Promise<Medicamento[]> {
    catalogo ??= descargar().catch((error: unknown) => {
      catalogo = null // si falla, el siguiente intento vuelve a pedirlo
      throw error
    })
    return catalogo
  },
}
