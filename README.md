# LUMED · Frontend de gestión oftalmológica

Frontend del sistema de gestión de LUMED Centro Médico (óptica y oftalmología).
Por ahora funciona solo con **datos de prueba**; la capa de servicios está lista para conectarse a una API REST en Spring Boot.

**Stack:** Vite · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui (Radix) · React Router · react-hook-form + zod · TanStack Table · lucide-react

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # opcional: token de Factiliza para consultar DNI
npm run dev                  # http://localhost:5173
```

Acceso de prueba: **lumed / lumed2026** (el login tiene un botón "Autocompletar").

| Comando           | Qué hace                                         |
| ----------------- | ------------------------------------------------ |
| `npm run dev`     | Servidor de desarrollo                           |
| `npm run build`   | Comprobación de tipos (`tsc -b`) y build de producción |
| `npm run preview` | Sirve el build de `dist/`                        |
| `npm run lint`    | Linter (oxlint)                                  |

## Módulos y rutas

Flujo de atención del paciente (igual que el HTML original):

| Ruta            | Módulo        | Qué hace |
| --------------- | ------------- | -------- |
| `/admision`     | Admisión      | Registra paciente y cita (busca el DNI en los pacientes y luego en RENIEC). La cita entra a la cola de Optometría. |
| `/optometria`   | Optometría    | Cola de hoy / próximas, lensometría, refracción subjetiva, ficha refractiva A5. Deriva a Oftalmología u Óptica. |
| `/oftalmologia` | Oftalmología  | Historia clínica **volátil** (no se guarda): anamnesis, examen físico, PIO, CIE-10, plan, CPMS, firma. Imprime HC, receta y solicitud (A4). |
| `/optica`       | Óptica        | Receta importada, orden de laboratorio (A4), "compró / no compró". Si compra, se crea la orden de trabajo. |

Gestión: `/clientes`, `/citas`, `/recetas`, `/ordenes`, `/ventas`, `/inventario`.

## Estructura

```
src/
  components/ui/       componentes de shadcn (generados)
  components/layout/   AppSidebar, Header, MainLayout, ThemeProvider, ModeToggle
  components/shared/   DataTable, PrintDialog, PatientQueue, RefraccionTable, campos de formulario…
  features/            un módulo por carpeta: auth, citas, clientes, recetas, oftalmologia, ordenes, ventas, inventario
  pages/               una página por ruta
  services/            capa de datos (hoy mocks, mañana API REST)
  lib/                 utils, formato, navegación y mock-data.ts
  types/               Cliente, Receta, Producto, Venta, OrdenTrabajo, Cita…
  routes.tsx           rutas (carga diferida por página)
```

## Conectar el backend (Spring Boot)

Cada servicio de `src/services/` tiene dos ramas: mock y REST. Para usar la API real:

```bash
# .env.local
VITE_USE_MOCKS=false
VITE_API_URL=http://localhost:8080/api
```

Endpoints que esperan los servicios:

| Método | Endpoint | Servicio |
| ------ | -------- | -------- |
| POST  | `/auth/login` | `authService.login` |
| GET   | `/clientes`, `/clientes/{id}`, `/clientes?documento=` | `clientesService` |
| GET   | `/clientes/{id}/historial` | `citasService.historial` |
| GET   | `/citas`, `/citas?estado=`, `/citas/{id}` | `citasService` |
| POST  | `/admision` | `citasService.registrarAdmision` |
| PUT   | `/citas/{id}/optometria` | `citasService.guardarOptometria` |
| PATCH | `/citas/{id}/estado` | `citasService.cambiarEstado` |
| POST  | `/citas/{id}/optica` | `citasService.finalizarOptica` |
| GET   | `/recetas`, `/productos`, `/ordenes`, `/ventas` | listados |
| PATCH | `/ordenes/{id}/estado` | `ordenesService.cambiarEstado` |

Los tipos de `src/types` describen los DTO esperados (ids `string`, fechas `yyyy-MM-dd`).

En modo mock los cambios se guardan en `localStorage`. Para volver a los datos iniciales: menú de usuario (abajo en la barra lateral) → **Restablecer datos de prueba**.

## Consulta de DNI (Factiliza)

La consulta pasa por el proxy de Vite (`/api/factiliza`), que añade el token `FACTILIZA_TOKEN` de `.env.local`, así el token no llega al navegador.
Si la API no responde, se usan datos de prueba locales (DNI `45871234` y `71234567`).
**Ojo:** ese proxy solo existe con `npm run dev`. En producción, la consulta debe hacerla el backend.
