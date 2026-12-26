import {
  BoxesIcon,
  CalendarDaysIcon,
  CalendarPlusIcon,
  FileHeartIcon,
  GlassesIcon,
  type LucideIcon,
  ReceiptTextIcon,
  ScrollTextIcon,
  StoreIcon,
  UserPlusIcon,
  UsersIcon,
  WrenchIcon,
} from 'lucide-react'
import type { EstadoCita } from '@/types'

export interface NavItem {
  title: string
  url: string
  icon: LucideIcon
  description: string
  /** Lo que cuenta el badge del menú: la cola de un estado o las citas de hoy */
  cola?: EstadoCita | 'hoy'
  /** Aviso en el encabezado: qué datos del módulo no guarda todavía optica-backend */
  aviso?: string
}

/** Flujo de atención: Registro de cliente → Admisión → Optometría → Oftalmología → Óptica */
export const navFlujo: NavItem[] = [
  { title: 'Registro de cliente', url: '/registro-cliente', icon: UserPlusIcon, description: 'Alta y actualización de clientes' },
  { title: 'Admisión', url: '/admision', icon: CalendarPlusIcon, description: 'Generación de citas', cola: 'hoy' },
  { title: 'Optometría', url: '/optometria', icon: GlassesIcon, description: 'Lensometría y refracción subjetiva', cola: 'optometria' },
  { title: 'Oftalmología', url: '/oftalmologia', icon: FileHeartIcon, description: 'Historia clínica oftalmológica', cola: 'oftalmologia' },
  { title: 'Óptica', url: '/optica', icon: StoreIcon, description: 'Órdenes de laboratorio y venta', cola: 'optica', aviso: 'Medicamentos y órdenes: solo en este navegador' },
]

export const navGestion: NavItem[] = [
  { title: 'Clientes', url: '/clientes', icon: UsersIcon, description: 'Pacientes registrados' },
  { title: 'Citas', url: '/citas', icon: CalendarDaysIcon, description: 'Agenda completa de citas' },
  { title: 'Recetas', url: '/recetas', icon: ScrollTextIcon, description: 'Fichas refractivas emitidas' },
  { title: 'Órdenes de trabajo', url: '/ordenes', icon: WrenchIcon, description: 'Pedidos al laboratorio', aviso: 'Se guarda solo en este navegador' },
  { title: 'Ventas', url: '/ventas', icon: ReceiptTextIcon, description: 'Ventas de Óptica' },
  { title: 'Inventario', url: '/inventario', icon: BoxesIcon, description: 'Monturas, lunas y accesorios' },
]

export const allNav = [...navFlujo, ...navGestion]
export const findNav = (pathname: string) => allNav.find((n) => pathname.startsWith(n.url))
