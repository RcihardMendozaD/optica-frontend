import { cn } from '@/lib/utils'

/** Isotipo de LUMED, con los colores del tema (acento + neutro). */
export function LumedMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn('size-8', className)} aria-hidden="true">
      <path d="M24 8H34V22H26V14H24V24H14V38H24V50H34V42H38V56H20V42H8V20H20V8H24Z" className="fill-primary" />
      <path d="M26 24V40H40V34H32V24H26Z" className="fill-primary" />
      <path d="M36 8H44V20H56V42H44V46H38V36H50V26H38V14H36V8Z" className="fill-muted-foreground/70" />
    </svg>
  )
}

export function LumedLogo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <LumedMark />
      {!compact && (
        <div className="leading-none">
          <div className="text-lg font-extrabold tracking-tight">
            <span className="text-primary">LU</span>
            <span className="text-muted-foreground">MED</span>
          </div>
          <div className="mt-0.5 text-[9px] font-semibold tracking-[0.22em] text-primary">CENTRO MÉDICO</div>
        </div>
      )}
    </div>
  )
}

/** Logo para documentos impresos: colores fijos, independientes del tema. */
export function LumedPrintLogo({ width = 146 }: { width?: number }) {
  return (
    <svg width={width} height={(width * 100) / 360} viewBox="0 0 360 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M40 12V40H12V68H40" stroke="#1e3a6e" strokeWidth="6.5" strokeLinecap="square" />
      <path d="M40 68V90H68V68" stroke="#1e3a6e" strokeWidth="6.5" strokeLinecap="square" />
      <path d="M51 12V55C51 60 54 63 59 63H78" stroke="#1e3a6e" strokeWidth="6.5" strokeLinecap="square" />
      <path d="M58 12H74V40H102V68H78" stroke="#94a3b8" strokeWidth="6.5" strokeLinecap="square" />
      <text x="122" y="66" fontFamily="Geist Variable, Arial, sans-serif" fontWeight="800" fontSize="56" letterSpacing="2">
        <tspan fill="#1e3a6e">LU</tspan>
        <tspan fill="#94a3b8">MED</tspan>
      </text>
    </svg>
  )
}

export const CLINICA = {
  nombre: 'LUMED Centro Médico',
  direccion: 'Av. Militar 1707 - Lince',
  contacto: '915379346',
}
