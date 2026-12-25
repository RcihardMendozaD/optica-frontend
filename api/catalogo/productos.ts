/**
 * Función serverless de Vercel: catálogo completo de medicamentos en una sola respuesta.
 *
 * optica-backend entrega como máximo 100 productos por página, así que aquí se
 * juntan todas las páginas y el CDN de Vercel guarda el resultado un día. El
 * navegador hace una única petición y el backend casi no recibe carga.
 *
 * En desarrollo la sirve el plugin `catalogoDev` de vite.config.ts.
 */
const API = 'https://optica-backend-o9ut.onrender.com/api/productos'
const POR_PAGINA = 100
const EN_PARALELO = 5

interface Producto {
  id: number
  nombre_producto: string
  concentracion: string | null
  nombre_ifa: string
}

async function traerPagina(pagina: number, reintentos = 2): Promise<{ total: number; items: Producto[] }> {
  try {
    const res = await fetch(`${API}?pagina=${pagina}&por_pagina=${POR_PAGINA}`, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`Error ${res.status} en la página ${pagina}`)
    return (await res.json()) as { total: number; items: Producto[] }
  } catch (error) {
    if (!reintentos) throw error
    return traerPagina(pagina, reintentos - 1)
  }
}

export async function GET(): Promise<Response> {
  try {
    const primera = await traerPagina(1)
    const paginas = [primera.items]
    const ultima = Math.ceil(primera.total / POR_PAGINA)
    let siguiente = 2
    const trabajador = async () => {
      while (siguiente <= ultima) {
        const pagina = siguiente++
        paginas[pagina - 1] = (await traerPagina(pagina)).items
      }
    }
    await Promise.all(Array.from({ length: EN_PARALELO }, trabajador))

    const porId = new Map(paginas.flat().map((p) => [p.id, p]))
    const items = [...porId.values()].map(({ id, nombre_producto, concentracion, nombre_ifa }) => ({
      id,
      nombre_producto,
      concentracion,
      nombre_ifa,
    }))
    return Response.json(items, {
      headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' },
    })
  } catch {
    // Los errores no se cachean: la siguiente petición vuelve a intentarlo
    return Response.json(
      { message: 'No se pudo cargar el catálogo de medicamentos.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
