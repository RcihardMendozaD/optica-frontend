/**
 * Función serverless de Vercel: consulta un DNI en Factiliza.
 * Hace en producción lo mismo que el proxy de Vite en desarrollo:
 * el token (FACTILIZA_TOKEN) vive solo en el servidor, nunca en el navegador.
 *
 * vercel.json reescribe /api/factiliza/dni/info/:dni → /api/dni?dni=:dni
 */
export async function GET(request: Request): Promise<Response> {
  const dni = new URL(request.url).searchParams.get('dni') ?? ''

  if (!/^\d{8}$/.test(dni)) {
    return Response.json({ success: false, message: 'El DNI debe tener 8 dígitos.' }, { status: 400 })
  }

  const token = process.env.FACTILIZA_TOKEN
  if (!token) {
    return Response.json({ success: false, message: 'Falta configurar FACTILIZA_TOKEN en Vercel.' }, { status: 500 })
  }

  try {
    const res = await fetch(`https://api.factiliza.com/v1/dni/info/${dni}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
    const body = await res.text()
    return new Response(body, {
      status: res.status,
      headers: { 'Content-Type': res.headers.get('Content-Type') ?? 'application/json' },
    })
  } catch {
    return Response.json({ success: false, message: 'No se pudo conectar con Factiliza.' }, { status: 502 })
  }
}
