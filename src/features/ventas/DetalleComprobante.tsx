import { BanIcon, FileCodeIcon, FileMinusIcon, FilePlusIcon, FileTextIcon, Loader2Icon, ReceiptTextIcon, RefreshCwIcon, SendIcon, Trash2Icon } from 'lucide-react'
import { useState } from 'react'
import { EstadoComprobanteBadge } from '@/components/shared/StatusBadge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/features/auth/auth-context'
import { avisarError, avisarResultado } from '@/features/ventas/avisos'
import { FormularioNota } from '@/features/ventas/FormularioNota'
import { NOMBRE_TIPO } from '@/features/ventas/comprobantes-columns'
import { useQuery } from '@/hooks/use-query'
import { formatFecha, formatMoneda, orDash } from '@/lib/format'
import { esAdmin } from '@/lib/permisos'
import { comprobantesService } from '@/services/ventas.service'
import type { Comprobante, ComprobanteDetalle } from '@/types'

type Vista = 'detalle' | 'nota_credito' | 'nota_debito' | 'anular' | 'descartar'

interface Props {
  id: string | null
  /** null cierra */
  onVer: (id: string | null) => void
  onEmitirOtro: (ventaId: string) => void
}

/** Un comprobante con sus importes, archivos, notas y lo que se puede hacer con él. */
export function DetalleComprobante({ id, onVer, onEmitirOtro }: Props) {
  return (
    <Dialog open={!!id} onOpenChange={(o) => !o && onVer(null)}>
      {id && <Contenido key={id} id={id} onVer={onVer} onEmitirOtro={onEmitirOtro} />}
    </Dialog>
  )
}

function Contenido({ id, onVer, onEmitirOtro }: Props & { id: string }) {
  const { data: c, error } = useQuery(() => comprobantesService.obtener(id))
  const [vista, setVista] = useState<Vista>('detalle')

  if (!c)
    return (
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Comprobante</DialogTitle>
          <DialogDescription>{error ? error.message : 'Cargando…'}</DialogDescription>
        </DialogHeader>
      </DialogContent>
    )
  const volver = () => setVista('detalle')
  if (vista === 'nota_credito' || vista === 'nota_debito') return <FormularioNota comprobante={c} tipo={vista} onVolver={volver} onEmitida={onVer} />
  if (vista === 'anular') return <Anular c={c} onVolver={volver} />
  if (vista === 'descartar') return <Descartar c={c} onVolver={volver} onListo={() => onVer(null)} />
  return <Ficha c={c} onVista={setVista} onVer={onVer} onEmitirOtro={onEmitirOtro} />
}

function Ficha({ c, onVista, onVer, onEmitirOtro }: { c: ComprobanteDetalle; onVista: (v: Vista) => void } & Omit<Props, 'id'>) {
  const { data: config } = useQuery(() => comprobantesService.configuracion())
  // Notas, bajas y descartes: solo el administrador, igual que en la API
  const admin = esAdmin(useAuth().usuario)
  const [enviando, setEnviando] = useState(false)
  const esVenta = c.tipo === 'factura' || c.tipo === 'boleta'
  const vigente = c.estado === 'emitido' || c.estado === 'aceptado'
  const notas = c.notas.filter((n) => n.estado !== 'rechazado' && n.estado !== 'anulado')
  const anuladoPorNota = notas.some((n) => n.tipo === 'nota_credito' && [1, 2, 6].includes(n.nota?.codigo ?? 0))
  // Mismas reglas que sp_solicitar_anulacion
  const anulable = vigente && !notas.length && !c.nota?.devuelveStock && !(c.tipo === 'nota_credito' && c.nota?.codigo === 2)
  const porEnviar = c.estado === 'pendiente' || c.estado === 'error'
  const t = c.totales
  const emisor = config?.emisor

  async function ejecutar(accion: Promise<Comprobante>) {
    setEnviando(true)
    try {
      avisarResultado(await accion)
    } catch (err) {
      avisarError(err, 'No se pudo actualizar el comprobante.')
    } finally {
      setEnviando(false)
    }
  }

  const importes: [string, number][] = [
    ...(t.totalDescuento > 0 ? ([['Descuentos (sin IGV)', -t.totalDescuento]] as [string, number][]) : []),
    ...(t.gravada > 0 ? ([['Gravada', t.gravada]] as [string, number][]) : []),
    ...(t.inafecta > 0 ? ([['Inafecta', t.inafecta]] as [string, number][]) : []),
    [`IGV ${t.porcentajeIgv} %`, t.igv],
  ]
  const datos: [string, string][] = [
    [c.cliente.tipoDocumento === 'SIN_DOCUMENTO' ? 'Documento' : c.cliente.tipoDocumento, orDash(c.cliente.documento === '-' ? '' : c.cliente.documento)],
    ['Emisión', formatFecha(c.fechaEmision)],
    ['Pago', orDash(c.metodoPago)],
    ['Dirección', orDash(c.cliente.direccion)],
    ['Correo', orDash(c.cliente.correo)],
    ['Registró', orDash(c.usuario)],
  ]
  const archivos = [
    { url: c.archivos.pdf, nombre: 'PDF', icon: FileTextIcon },
    { url: c.archivos.xml, nombre: 'XML', icon: FileCodeIcon },
    { url: c.archivos.cdr, nombre: 'Constancia SUNAT', icon: FileCodeIcon },
  ].filter((a) => a.url)

  return (
    <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-3xl">
      <DialogHeader className="border-b p-4 pr-12 text-left sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <DialogTitle className="text-lg">
            {NOMBRE_TIPO[c.tipo]} {c.numero}
          </DialogTitle>
          <EstadoComprobanteBadge estado={c.estado} />
        </div>
        <DialogDescription>{c.cliente.denominacion}</DialogDescription>
      </DialogHeader>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
        {(porEnviar || c.estado === 'rechazado' || c.estado === 'anulando' || c.error) && (
          <Alert variant={c.estado === 'error' || c.estado === 'rechazado' ? 'destructive' : 'default'}>
            <AlertTitle>{c.error && !porEnviar ? c.error.mensaje : c.mensaje}</AlertTitle>
            <AlertDescription>
              {c.estado === 'pendiente' && 'La venta ya está registrada. Consulta el estado o vuelve a enviarlo; no se emitirá dos veces.'}
              {c.estado === 'error' && (c.error?.sugerencia || (admin ? 'Vuelve a enviarlo o descártalo.' : 'Vuelve a enviarlo.'))}
              {c.estado === 'rechazado' && 'No tiene validez. La venta sigue registrada.'}
              {c.estado === 'anulando' && c.anulacion?.devuelveStock && 'Los productos vuelven al stock cuando SUNAT acepte la baja.'}
              {vigente && c.error?.sugerencia}
            </AlertDescription>
          </Alert>
        )}

        {c.referencia && c.nota && (
          <div className="rounded-lg border bg-muted/40 p-4 text-sm">
            <p>
              <span className="font-medium">{c.nota.descripcion}</span> de la{' '}
              <button type="button" className="font-medium text-primary underline-offset-4 hover:underline" onClick={() => onVer(c.referencia!.id)}>
                {c.referencia.tipo} {c.referencia.numero}
              </button>
            </p>
            <p className="text-muted-foreground">{c.nota.motivo}</p>
          </div>
        )}

        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
          {datos.map(([nombre, valor]) => (
            <div key={nombre} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{nombre}</dt>
              <dd className="font-medium break-words">{valor}</dd>
            </div>
          ))}
        </dl>

        <div className="overflow-hidden rounded-lg border text-sm">
          <ul className="divide-y">
            {c.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 px-3 py-2">
                <span>
                  {i.cantidad} × {i.descripcion} {i.codigo && <span className="text-muted-foreground">({i.codigo})</span>}
                  <span className="block text-xs text-muted-foreground">
                    {formatMoneda(i.precioUnitario)} c/u{i.descuento > 0 && ' con descuento'}
                  </span>
                </span>
                <span className="tabular-nums">{formatMoneda(i.total)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-1 border-t bg-muted/40 px-3 py-2">
            {importes.map(([nombre, valor]) => (
              <div key={nombre} className="flex justify-between gap-4 text-muted-foreground">
                <dt>{nombre}</dt>
                <dd className="tabular-nums">{formatMoneda(valor)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 text-base font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatMoneda(t.total)}</dd>
            </div>
          </dl>
        </div>

        {c.notas.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Notas de este comprobante</p>
            <ul className="divide-y rounded-lg border text-sm">
              {c.notas.map((n) => (
                <li key={n.id}>
                  <button type="button" className="flex w-full items-center justify-between gap-4 px-3 py-2 text-left hover:bg-muted/60" onClick={() => onVer(n.id)}>
                    <span>
                      {NOMBRE_TIPO[n.tipo]} {n.numero}
                      <span className="block text-xs text-muted-foreground">{n.nota?.descripcion}</span>
                    </span>
                    <span className="flex items-center gap-3">
                      <EstadoComprobanteBadge estado={n.estado} />
                      <span className="tabular-nums">{formatMoneda(n.tipo === 'nota_credito' ? -n.totales.total : n.totales.total)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {c.sunat.descripcion && vigente && <p className="text-sm text-muted-foreground">SUNAT: {c.sunat.descripcion}</p>}
        {c.anulacion && (
          <p className="text-sm text-muted-foreground">
            Motivo de la anulación: {c.anulacion.motivo}
            {c.anulacion.ticket && ` · Ticket ${c.anulacion.ticket}`}
          </p>
        )}
        {emisor?.ruc && (
          <p className="border-t pt-3 text-xs text-muted-foreground">
            Emitido por {emisor.razonSocial || emisor.nombreComercial} · RUC {emisor.ruc}
            {emisor.direccion && ` · ${emisor.direccion}`}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:px-6">
        {archivos.map((a) => (
          <Button key={a.nombre} asChild variant={a.nombre === 'PDF' ? 'default' : 'outline'} size="sm">
            <a href={a.url!} target="_blank" rel="noreferrer">
              <a.icon /> {a.nombre}
            </a>
          </Button>
        ))}
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          {(c.estado === 'pendiente' || c.estado === 'emitido' || c.estado === 'anulando') && (
            <Button variant="outline" size="sm" disabled={enviando} onClick={() => ejecutar(comprobantesService.consultar(c.id))}>
              {enviando ? <Loader2Icon className="animate-spin" /> : <RefreshCwIcon />} Consultar estado
            </Button>
          )}
          {porEnviar && (
            <Button size="sm" disabled={enviando} onClick={() => ejecutar(comprobantesService.reenviar(c.id))}>
              <SendIcon /> Volver a enviar
            </Button>
          )}
          {admin && c.estado === 'error' && (
            <Button variant="destructive" size="sm" disabled={enviando} onClick={() => onVista('descartar')}>
              <Trash2Icon /> Descartar
            </Button>
          )}
          {c.ventaPorFacturar && (
            <Button size="sm" onClick={() => onEmitirOtro(c.ventaId)}>
              <ReceiptTextIcon /> Emitir otro comprobante
            </Button>
          )}
          {admin && esVenta && vigente && !anuladoPorNota && (
            <>
              <Button variant="outline" size="sm" onClick={() => onVista('nota_credito')}>
                <FileMinusIcon /> Nota de crédito
              </Button>
              <Button variant="outline" size="sm" onClick={() => onVista('nota_debito')}>
                <FilePlusIcon /> Nota de débito
              </Button>
            </>
          )}
          {admin && anulable && (
            <Button variant="destructive" size="sm" onClick={() => onVista('anular')}>
              <BanIcon /> Anular
            </Button>
          )}
        </div>
      </div>
    </DialogContent>
  )
}

function Anular({ c, onVolver }: { c: Comprobante; onVolver: () => void }) {
  const esVenta = c.tipo === 'factura' || c.tipo === 'boleta'
  const [motivo, setMotivo] = useState('')
  const [devolver, setDevolver] = useState(true)
  const [intentado, setIntentado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const invalido = intentado && motivo.trim().length < 3

  async function anular() {
    setIntentado(true)
    if (motivo.trim().length < 3) return
    setEnviando(true)
    try {
      avisarResultado(await comprobantesService.anular(c.id, motivo.trim(), esVenta && devolver))
      onVolver()
    } catch (err) {
      avisarError(err, 'No se pudo anular.')
      setEnviando(false)
    }
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>¿Anular la {NOMBRE_TIPO[c.tipo].toLowerCase()} {c.numero}?</DialogTitle>
        <DialogDescription>Se comunica la baja a SUNAT y no se puede deshacer. SUNAT puede tardar en aceptarla.</DialogDescription>
      </DialogHeader>
      <Field data-invalid={invalido}>
        <FieldLabel htmlFor="motivo-baja">Motivo</FieldLabel>
        <Input id="motivo-baja" value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={100} placeholder="Error en los datos del cliente" aria-invalid={invalido} />
        <FieldError errors={[invalido ? { message: 'Escribe 3 caracteres o más' } : undefined]} />
      </Field>
      {esVenta && (
        <Label className="items-start font-normal">
          <Checkbox checked={devolver} onCheckedChange={(v) => setDevolver(v === true)} />
          <span>
            Anular también la venta y devolver los productos al stock
            <span className="block text-xs text-muted-foreground">Quita la marca si el cliente se quedó con ellos: podrás emitir otro comprobante.</span>
          </span>
        </Label>
      )}
      <DialogFooter>
        <Button variant="outline" onClick={onVolver} disabled={enviando}>
          Volver
        </Button>
        <Button variant="destructive" onClick={anular} disabled={enviando}>
          {enviando && <Loader2Icon className="animate-spin" />} Anular
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

function Descartar({ c, onVolver, onListo }: { c: Comprobante; onVolver: () => void; onListo: () => void }) {
  const [enviando, setEnviando] = useState(false)

  async function descartar() {
    setEnviando(true)
    try {
      await comprobantesService.descartar(c.id)
      onListo()
    } catch (err) {
      avisarError(err, 'No se pudo descartar.')
      onVolver()
    }
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>¿Descartar {c.numero}?</DialogTitle>
        <DialogDescription>
          {c.creaVenta ? 'Se borra junto con su venta y los productos vuelven al stock.' : 'Se borra solo este comprobante; la venta sigue registrada.'}
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button variant="outline" onClick={onVolver}>
          Volver
        </Button>
        <Button variant="destructive" onClick={descartar} disabled={enviando}>
          {enviando && <Loader2Icon className="animate-spin" />} Descartar
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
