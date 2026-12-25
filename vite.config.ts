import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { GET as catalogoProductos } from './api/catalogo/productos.ts'

/** Sirve en desarrollo la misma función que Vercel, cacheada mientras viva el servidor. */
function catalogoDev(): Plugin {
  let cache: string | null = null
  return {
    name: 'catalogo-dev',
    configureServer(server) {
      server.middlewares.use('/api/catalogo/productos', async (_req, res) => {
        res.setHeader('Content-Type', 'application/json')
        if (!cache) {
          const respuesta = await catalogoProductos()
          const cuerpo = await respuesta.text()
          if (!respuesta.ok) {
            res.statusCode = respuesta.status
            res.end(cuerpo)
            return
          }
          cache = cuerpo
        }
        res.end(cache)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Variables sin prefijo VITE_: solo existen en el servidor de desarrollo
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss(), catalogoDev()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          // Librerías en chunks propios: se cachean aparte del código de la app
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
              { name: 'ui', test: /node_modules[\\/](radix-ui|@radix-ui|@floating-ui|lucide-react|sonner|next-themes|react-day-picker|cmdk)/ },
              { name: 'forms', test: /node_modules[\\/](zod|react-hook-form|@hookform)[\\/]/ },
            ],
          },
        },
      },
    },
    server: {
      proxy: {
        // /api/factiliza/dni/info/12345678 -> https://api.factiliza.com/v1/dni/info/12345678
        '/api/factiliza': {
          target: 'https://api.factiliza.com/v1',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/factiliza/, ''),
          headers: { Authorization: `Bearer ${env.FACTILIZA_TOKEN ?? ''}` },
        },
      },
    },
  }
})
