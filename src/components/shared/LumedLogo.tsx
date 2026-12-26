import isotipoSvg from '@/assets/lumed-isotipo.svg?raw'
import logoSvg from '@/assets/lumed-logo.svg?raw'
import { cn } from '@/lib/utils'

const NOMBRE_LOGO = 'LUMED Consultorio Médico y Óptica'

/**
 * Logo oficial de LUMED; `compact` muestra solo el isotipo. El tamaño se define
 * con el ancho (`className`). El SVG va incrustado, no como <img>, para que ya
 * esté dibujado cuando se abre el diálogo de impresión.
 */
export function LumedLogo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div
      role="img"
      aria-label={NOMBRE_LOGO}
      className={cn('shrink-0 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full', compact ? 'w-8' : 'w-52', className)}
      dangerouslySetInnerHTML={{ __html: compact ? isotipoSvg : logoSvg }}
    />
  )
}

export const CLINICA = {
  nombre: 'LUMED Centro Médico',
  direccion: 'Av. Militar 1707 - Lince',
  contacto: '915379346',
}
