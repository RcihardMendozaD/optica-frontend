import { ChevronsUpDownIcon, LogOutIcon, RotateCcwIcon } from 'lucide-react'
import { NavLink, useLocation } from 'react-router'
import { toast } from 'sonner'
import { LumedLogo } from '@/components/shared/LumedLogo'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { useAuth } from '@/features/auth/auth-context'
import { useQuery } from '@/hooks/use-query'
import { navFlujo, navGestion, type NavItem } from '@/lib/navigation'
import { citasService } from '@/services/citas.service'
import { USE_MOCKS } from '@/services/http'
import { resetMockDb } from '@/services/mock-db'

function NavGroup({ label, items, counts }: { label: string; items: NavItem[]; counts?: Record<string, number> }) {
  const { pathname } = useLocation()
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const count = item.cola ? counts?.[item.cola] : undefined
            return (
              <SidebarMenuItem key={item.url}>
                <SidebarMenuButton asChild isActive={pathname.startsWith(item.url)} tooltip={item.title}>
                  <NavLink to={item.url} onClick={() => isMobile && setOpenMobile(false)}>
                    <item.icon />
                    <span>{item.title}</span>
                  </NavLink>
                </SidebarMenuButton>
                {count ? <SidebarMenuBadge>{count}</SidebarMenuBadge> : null}
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

export function AppSidebar() {
  const { usuario, logout } = useAuth()
  const { data: citas } = useQuery(() => citasService.listar())
  const counts = (citas ?? []).reduce<Record<string, number>>((acc, c) => {
    acc[c.estado] = (acc[c.estado] ?? 0) + 1
    return acc
  }, {})

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center border-b px-3">
        <LumedLogo className="group-data-[collapsible=icon]:hidden" />
        <LumedLogo compact className="hidden group-data-[collapsible=icon]:flex" />
      </SidebarHeader>

      <SidebarContent>
        <NavGroup label="Flujo de atención" items={navFlujo} counts={counts} />
        <NavGroup label="Gestión" items={navGestion} />
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg">
                  <Avatar className="size-8 rounded-md">
                    <AvatarFallback className="rounded-md bg-primary text-xs font-semibold text-primary-foreground">LU</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{usuario?.nombre}</span>
                    <span className="truncate text-xs text-muted-foreground">{usuario?.rol}</span>
                  </div>
                  <ChevronsUpDownIcon className="ml-auto" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-(--radix-dropdown-menu-trigger-width) min-w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="text-sm font-medium">{usuario?.nombre}</div>
                  <div className="text-xs text-muted-foreground">Usuario: {usuario?.usuario}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {USE_MOCKS && (
                  <DropdownMenuItem
                    onSelect={() => {
                      resetMockDb()
                      toast.info('Datos de prueba restablecidos.')
                    }}
                  >
                    <RotateCcwIcon /> Restablecer datos de prueba
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem variant="destructive" onSelect={logout}>
                  <LogOutIcon /> Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
