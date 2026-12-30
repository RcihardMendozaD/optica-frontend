import { hoy } from '@/lib/format'
import type { Cita, HorarioAtencion } from '@/types'

/** Igual que sp_validar_horario en optica-backend: cada cita ocupa 20 minutos. */
export const DURACION_MIN = 20

export const aMinutos = (hora: string) => {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + m
}

export const aHora = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

export const minutosAhora = () => {
  const d = new Date()
  return d.getHours() * 60 + d.getMinutes()
}

/** Todos los turnos de un día: el primero a la apertura; el último termina antes del cierre. */
export function turnosDelDia({ apertura, cierre }: HorarioAtencion): string[] {
  const turnos: string[] = []
  for (let t = aMinutos(apertura); t + DURACION_MIN <= aMinutos(cierre); t += DURACION_MIN) turnos.push(aHora(t))
  return turnos
}

/**
 * Turnos libres de un día: sin los que se cruzan con otra cita ni, si es hoy, los que ya terminaron.
 * Al editar una cita (`actual`), su propia hora sigue disponible.
 */
export function turnosLibres(fecha: string, citas: Cita[], horario: HorarioAtencion, actual?: Cita): string[] {
  const ocupados = citas.filter((c) => c.fecha === fecha && c.estado !== 'cancelada' && c.id !== actual?.id).map((c) => aMinutos(c.hora))
  const desde = fecha === hoy() ? minutosAhora() : -1
  const libres = turnosDelDia(horario).filter((hora) => {
    const t = aMinutos(hora)
    return t + DURACION_MIN > desde && ocupados.every((o) => Math.abs(o - t) >= DURACION_MIN)
  })
  if (actual?.fecha === fecha && !libres.includes(actual.hora)) libres.push(actual.hora)
  return libres.sort()
}

const yaPaso = (cita: Cita) =>
  cita.fecha < hoy() || (cita.fecha === hoy() && aMinutos(cita.hora) + DURACION_MIN <= minutosAhora())

/** Igual que el backend: se edita o cancela solo si el paciente espera en Optometría y su turno no ha terminado. */
export const esModificable = (cita: Cita) => cita.estado === 'optometria' && !yaPaso(cita)

/**
 * La otra cita del paciente ese día, si la tiene: solo puede tener una (sp_validar_cita_unica en optica-backend).
 * Al editar una cita sin moverla de día no se comprueba.
 */
export const otraCitaDelDia = (clienteId: string, fecha: string, citas: Cita[], actual?: Cita) =>
  fecha === actual?.fecha ? undefined : citas.find((c) => c.clienteId === clienteId && c.fecha === fecha && c.estado !== 'cancelada' && c.id !== actual?.id)
