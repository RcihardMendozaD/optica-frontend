import {
  BoxesIcon,
  CalendarDaysIcon,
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
  /** Estado de cita cuya cola se cuenta en el badge del menú */
  cola?: EstadoCita
}

/** Flujo de atención del HTML original: Admisión → Optometría → Oftalmología → Óptica */
export const navFlujo: NavItem[] = [
  { title: 'Admisión', url: '/admision', icon: UserPlusIcon, description: 'Registro de pacientes y citas' },
  { title: 'Optometría', url: '/optometria', icon: GlassesIcon, description: 'Lensometría y refracción subjetiva', cola: 'optometria' },
  { title: 'Oftalmología', url: '/oftalmologia', icon: FileHeartIcon, description: 'Historia clínica oftalmológica', cola: 'oftalmologia' },
  { title: 'Óptica', url: '/optica', icon: StoreIcon, description: 'Órdenes de laboratorio y venta', cola: 'optica' },
]

export const navGestion: NavItem[] = [
  { title: 'Clientes', url: '/clientes', icon: UsersIcon, description: 'Pacientes registrados' },
  { title: 'Citas', url: '/citas', icon: CalendarDaysIcon, description: 'Agenda completa de citas' },
  { title: 'Recetas', url: '/recetas', icon: ScrollTextIcon, description: 'Fichas refractivas emitidas' },
  { title: 'Órdenes de trabajo', url: '/ordenes', icon: WrenchIcon, description: 'Pedidos al laboratorio' },
  { title: 'Ventas', url: '/ventas', icon: ReceiptTextIcon, description: 'Comprobantes de venta' },
  { title: 'Inventario', url: '/inventario', icon: BoxesIcon, description: 'Monturas, lunas y accesorios' },
]

export const allNav = [...navFlujo, ...navGestion]
export const findNav = (pathname: string) => allNav.find((n) => pathname.startsWith(n.url))
