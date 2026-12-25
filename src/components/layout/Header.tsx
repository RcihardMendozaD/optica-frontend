import { DatabaseIcon } from 'lucide-react'
import { useLocation } from 'react-router'
import { ModeToggle } from '@/components/layout/ModeToggle'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { findNav } from '@/lib/navigation'
import { USE_MOCKS } from '@/services/http'

export function Header() {
  const { pathname } = useLocation()
  const actual = findNav(pathname)

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70 print:hidden">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-5" />
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-sm font-semibold">{actual?.title ?? 'LUMED'}</h1>
        <p className="hidden truncate text-xs text-muted-foreground sm:block">{actual?.description}</p>
      </div>
      {USE_MOCKS && (
        <Badge variant="secondary" className="hidden gap-1.5 sm:inline-flex">
          <DatabaseIcon className="size-3" /> Datos de prueba
        </Badge>
      )}
      <ModeToggle />
    </header>
  )
}
