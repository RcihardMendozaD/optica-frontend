/**
 * Tarea diaria de Vercel (vercel.json → crons, 23:00 UTC = 18:00 en Perú).
 *
 * optica-backend está en el plan gratuito de Render y se duerme sin visitas. Esta llamada lo
 * enciende para que envíe por correo los recordatorios de las citas del día siguiente.
 */
const API = 'https://optica-backend-o9ut.onrender.com/api/ping'

export async function GET(): Promise<Response> {
  try {
    // Despertar puede tardar cerca de un minuto
    const res = await fetch(API, { signal: AbortSignal.timeout(55_000) })
    return Response.json({ despierto: res.ok }, { status: res.ok ? 200 : 502 })
  } catch {
    return Response.json({ despierto: false }, { status: 502 })
  }
}
