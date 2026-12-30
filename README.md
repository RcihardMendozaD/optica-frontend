# LUMED · Frontend de gestión oftalmológica

Frontend del sistema de gestión de LUMED Centro Médico (óptica y oftalmología).
Los datos se guardan con la API de **optica-backend** (FastAPI + Neon). Ver [Conexión con el backend](#conexión-con-el-backend).

**Stack:** Vite · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui (Radix) · React Router · react-hook-form + zod · TanStack Table · lucide-react

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # opcional: token de Factiliza para consultar DNI
npm run dev                  # http://localhost:5173
```

Necesita optica-backend encendido en `http://localhost:8000`. Se entra con un usuario de su base de datos.
El backend solo acepta los orígenes de su variable `CORS_ORIGINS` (en local, `http://localhost:5173`).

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
| `/registro-cliente` | Registro de cliente | Registra al cliente (busca el DNI en los clientes y luego en RENIEC). Si ya existe, sus correcciones se guardan al generar la cita. |
| `/admision`     | Admisión      | Busca a un cliente registrado y genera su cita, que entra a la cola de Optometría. |
| `/optometria`   | Optometría    | Pacientes en este paso, lensometría, refracción subjetiva, ficha refractiva A5. Deriva a Oftalmología u Óptica. |
| `/oftalmologia` | Oftalmología  | Historia clínica **volátil** (no se guarda): anamnesis, examen físico, PIO, CIE-10, plan, CPMS, firma. La receta de medicamentos sí se guarda. "Cita control" agenda la próxima cita. Imprime HC, receta y solicitud (A4). |
| `/optica`       | Óptica        | Receta, productos que se lleva, orden para el fabricante (A4, si lleva lunas) y boleta o factura, con el resumen del cobro a la vista. También "no compró". |

Gestión: `/clientes`, `/citas`, `/recetas`, `/ordenes`, `/ventas`, `/ventas/nueva`, `/inventario`, `/horario`.

Solo el rol `Administrador` ve Ventas y Horario de atención (`lib/permisos.ts`, `SoloAdmin`); la API aplica lo mismo.
El horario de las citas sale de la API, y cada paciente puede tener una cita por día.

Las boletas, facturas y notas las emite optica-backend con NubeFacT: aquí no hay ruta ni token. Los totales de
`features/ventas/importes.ts` se calculan igual que en `app/facturacion.py`; si no coinciden, la API rechaza la venta.

## Estructura

```
src/
  components/ui/       componentes de shadcn (generados)
  components/layout/   AppSidebar, Header, MainLayout, ThemeProvider, ModeToggle
  components/shared/   DataTable, PrintDialog, PatientQueue, RefraccionTable, campos de formulario…
  features/            un módulo por carpeta: auth, citas, clientes, recetas, oftalmologia, ordenes, ventas, inventario
  pages/               una página por ruta
  services/            capa de datos (API)
  lib/                 utils, formato, navegación
  types/               Cliente, Receta, Producto, Venta, OrdenTrabajo, Cita…
  routes.tsx           rutas (carga diferida por página)
```

## Conexión con el backend

La dirección de la API es `VITE_API_URL` (por defecto `http://localhost:8000/api`). El token del login viaja en
`Authorization: Bearer`; si vence, la app vuelve al login.

| Método | Endpoint | Servicio |
| ------ | -------- | -------- |
| POST  | `/auth/login` | `authService.login` |
| GET   | `/clientes`, `/clientes/{id}`, `/clientes?documento=` | `clientesService` |
| POST  | `/clientes` | `clientesService.registrar` |
| GET   | `/clientes/{id}/historial` | `citasService.historial` |
| GET   | `/citas`, `/citas?estado=` | `citasService` |
| POST  | `/citas` | `citasService.crear` |
| PUT   | `/citas/{id}` | `citasService.editar` |
| POST  | `/citas/{id}/cancelar` | `citasService.cancelar` |
| POST  | `/admision` | `citasService.crearActualizandoCliente` |
| PUT   | `/citas/{id}/optometria` | `citasService.guardarOptometria` |
| POST  | `/citas/{id}/no-compro` | `citasService.finalizarSinCompra` |
| PUT | `/citas/{id}/medicamentos` | `citasService.guardarMedicamentos` |
| GET, PATCH | `/ordenes`, `/ordenes/{id}/estado` | `ordenesService` (se crean con la venta de Óptica) |
| GET, POST | `/ventas` | `ventasService.listar`, `ventasService.vender` (y `citasService.vender` desde Óptica) |
| POST  | `/ventas/{id}/comprobante` | `ventasService.emitir` |
| —     | `/comprobantes…` | `comprobantesService`: listar, detalle, notas, anular, reenviar, consultar |
| GET, POST, PUT, DELETE | `/inventario`, `/inventario/{id}` | `inventarioService` |
| GET   | `/doctores?estado=` | `doctoresService` |
| PATCH | `/citas/{id}/estado` | `citasService.cambiarEstado` |

## Consulta de DNI (Factiliza)

La consulta pasa por el proxy de Vite (`/api/factiliza`), que añade el token `FACTILIZA_TOKEN` de `.env.local`, así el token no llega al navegador.
Si no responde, los datos se completan a mano.
En producción hace lo mismo la función `api/dni.ts` de Vercel, con `FACTILIZA_TOKEN` en las variables del proyecto.

## Publicación

Vercel: `npx vercel deploy --prod`. Necesita `VITE_API_URL` y `FACTILIZA_TOKEN` en las variables del proyecto.
`api/despertar.ts` corre a diario a las 18:00 (hora de Perú) para que el backend envíe los recordatorios de citas.
