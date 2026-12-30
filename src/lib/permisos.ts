import type { Usuario } from '@/types'

/** Igual que en optica-backend, que es quien lo hace cumplir: solo el administrador ve Ventas y cambia el horario. */
export const esAdmin = (usuario: Usuario | null) => usuario?.rol === 'Administrador'
