import { hoy } from '@/lib/format'
import type { Cita } from '@/types'

/** Igual que sp_validar_horario en optica-backend: cada cita ocupa 20 minutos. */
export const DURACION_MIN = 20

/** Horario de atención: primer turno a la apertura; el último termina al cierre. */
const APERTURA = '08:00'
const CIERRE = '20:00'

export const aMinutos = (hora: string) => {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + m
}

const aHora = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

export const minutosAhora = () => {
  const d = new Date()
  return d.getHours() * 60 + d.getMinutes()
}

/**
 * Turnos libres de un día: sin los que se cruzan con otra cita ni, si es hoy, los que ya terminaron.
 * Al editar una cita (`actual`), su propia hora sigue disponible.
 */
export function turnosLibres(fecha: string, citas: Cita[], actual?: Cita): string[] {
  const ocupados = citas.filter((c) => c.fecha === fecha && c.estado !== 'cancelada' && c.id !== actual?.id).map((c) => aMinutos(c.hora))
  const desde = fecha === hoy() ? minutosAhora() : -1
  const libres: string[] = []
  for (let t = aMinutos(APERTURA); t + DURACION_MIN <= aMinutos(CIERRE); t += DURACION_MIN) {
    if (t + DURACION_MIN > desde && ocupados.every((o) => Math.abs(o - t) >= DURACION_MIN)) libres.push(aHora(t))
  }
  if (actual?.fecha === fecha && !libres.includes(actual.hora)) libres.push(actual.hora)
  return libres.sort()
}

const yaPaso = (cita: Cita) =>
  cita.fecha < hoy() || (cita.fecha === hoy() && aMinutos(cita.hora) + DURACION_MIN <= minutosAhora())

/** Igual que el backend: se edita o cancela solo si el paciente espera en Optometría y su turno no ha terminado. */
export const esModificable = (cita: Cita) => cita.estado === 'optometria' && !yaPaso(cita)
