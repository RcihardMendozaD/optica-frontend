import type { ComponentType } from 'react'
import { createBrowserRouter, Navigate } from 'react-router'
import { MainLayout } from '@/components/layout/MainLayout'
import { SoloAdmin } from '@/components/layout/SoloAdmin'
import { LoginPage } from '@/pages/LoginPage'

/** Carga diferida: cada página se descarga recién al visitarla. */
const page = (loader: () => Promise<Record<string, ComponentType>>, name: string) => ({
  lazy: async () => ({ Component: (await loader())[name] }),
})

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <Navigate to="/admision" replace /> },
      // Flujo de atención (HTML original)
      { path: 'registro-cliente', ...page(() => import('@/pages/RegistroClientePage'), 'RegistroClientePage') },
      { path: 'admision', ...page(() => import('@/pages/AdmisionPage'), 'AdmisionPage') },
      { path: 'optometria', ...page(() => import('@/pages/OptometriaPage'), 'OptometriaPage') },
      { path: 'oftalmologia', ...page(() => import('@/pages/OftalmologiaPage'), 'OftalmologiaPage') },
      { path: 'optica', ...page(() => import('@/pages/OpticaPage'), 'OpticaPage') },
      // Gestión
      { path: 'clientes', ...page(() => import('@/pages/ClientesPage'), 'ClientesPage') },
      { path: 'clientes/:id', ...page(() => import('@/pages/HistoriaClientePage'), 'HistoriaClientePage') },
      { path: 'citas', ...page(() => import('@/pages/CitasPage'), 'CitasPage') },
      { path: 'recetas', ...page(() => import('@/pages/RecetasPage'), 'RecetasPage') },
      { path: 'ordenes', ...page(() => import('@/pages/OrdenesPage'), 'OrdenesPage') },
      { path: 'inventario', ...page(() => import('@/pages/InventarioPage'), 'InventarioPage') },
      {
        element: <SoloAdmin />,
        children: [
          { path: 'ventas', ...page(() => import('@/pages/VentasPage'), 'VentasPage') },
          { path: 'ventas/nueva', ...page(() => import('@/pages/NuevaVentaPage'), 'NuevaVentaPage') },
          { path: 'horario', ...page(() => import('@/pages/HorarioPage'), 'HorarioPage') },
        ],
      },
      { path: '*', ...page(() => import('@/pages/NotFoundPage'), 'NotFoundPage') },
    ],
  },
])
