import { Loader2Icon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { avisarError, avisarResultado } from '@/features/ventas/avisos'
import { importeValido } from '@/features/ventas/importes'
import { useQuery } from '@/hooks/use-query'
import { formatMoneda } from '@/lib/format'
import { comprobantesService } from '@/services/ventas.service'
import type { ComprobanteDetalle } from '@/types'

const TOTALES = [1, 2, 6]

/** Qué pasa con cada tipo de nota de crédito */
const EFECTO: Record<number, string> = {
  1: 'Anula toda la venta y devuelve los productos al stock.',
  2: 'Anula este comprobante. La venta sigue: después emites otro con el RUC correcto.',
  3: 'Corrige un texto. No cambia importes ni stock.',
  4: 'Rebaja un monto del total. No cambia el stock.',
  5: 'Rebaja un monto de los productos que indiques. No cambia el stock.',
  6: 'Devuelve todos los productos al stock y anula la venta.',
  7: 'Devuelve al stock las unidades que indiques.',
  8: 'Bonifica un monto. No cambia el stock.',
  9: 'Rebaja un monto. No cambia el stock.',
  10: 'Rebaja un monto. No cambia el stock.',
}

interface Props {
  comprobante: ComprobanteDetalle
  tipo: 'nota_credito' | 'nota_debito'
  onVolver: () => void
  onEmitida: (id: string) => void
}

/** Nota de crédito o débito sobre una factura o boleta. */
export function FormularioNota({ comprobante: c, tipo, onVolver, onEmitida }: Props) {
  const { data: config } = useQuery(() => comprobantesService.configuracion())
  const [codigo, setCodigo] = useState(0)
  const [motivo, setMotivo] = useState('')
  const [monto, setMonto] = useState('')
  const [porItem, setPorItem] = useState<Record<string, string>>({})
  const [conIgv, setConIgv] = useState(true)
  const [enviarCorreo, setEnviarCorreo] = useState(false)
  const [intentado, setIntentado] = useState(false)
  const [enviando, setEnviando] = useState(false)

  const credito = tipo === 'nota_credito'
  const vigentes = c.notas.filter((n) => n.tipo === 'nota_credito' && n.estado !== 'rechazado' && n.estado !== 'anulado')
  const conImporte = vigentes.some((n) => n.totales.total > 0)
  const opciones = (credito ? config?.notasCredito : config?.notasDebito) ?? []
  const items = c.items.map((i) => {
    const previas = vigentes.flatMap((n) => n.items.filter((x) => x.itemReferenciaId === i.id).map((x) => ({ ...x, codigo: n.nota?.codigo })))
    return {
      ...i,
      quedan: i.cantidad - previas.filter((x) => x.codigo === 7).reduce((s, x) => s + x.cantidad, 0),
      saldo: Math.round((i.totalNeto - previas.reduce((s, x) => s + x.total, 0)) * 100) / 100,
    }
  })

  const usaItems = credito && (codigo === 5 || codigo === 7)
  const usaMonto = !!codigo && !usaItems && !(credito && (codigo === 3 || TOTALES.includes(codigo)))
  const elegidos = items.filter((i) => porItem[i.id]?.trim())

  const errorItem = (i: (typeof items)[number]) => {
    const v = porItem[i.id]?.trim()
    if (!v) return undefined
    if (codigo === 7) return /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= i.quedan ? undefined : `De 1 a ${i.quedan}`
    return importeValido(v) && Number(v) <= i.saldo ? undefined : `Hasta ${formatMoneda(i.saldo)}`
  }
  const errores = {
    codigo: codigo ? undefined : 'Elige el tipo de nota',
    motivo: motivo.trim().length >= 3 ? undefined : 'Escribe 3 caracteres o más',
    monto: usaMonto && !importeValido(monto) ? 'Ej.: 10 o 10.50' : undefined,
    items: usaItems && !elegidos.length ? 'Indica al menos un producto' : undefined,
  }
  const mostrar = (e?: string) => (intentado && e ? [{ message: e }] : [])

  async function emitir() {
    setIntentado(true)
    if (Object.values(errores).some(Boolean) || (usaItems && items.some(errorItem))) return toast.error('Revisa los campos marcados en rojo.')
    setEnviando(true)
    try {
      const nota = await comprobantesService.emitirNota(c.id, {
        tipo,
        codigo,
        motivo: motivo.trim(),
        enviarCorreo,
        ...(usaMonto && { monto: Number(monto) }),
        ...(!credito && { conIgv }),
        ...(usaItems && { items: elegidos.map((i) => ({ itemId: Number(i.id), [codigo === 7 ? 'cantidad' : 'monto']: Number(porItem[i.id]) })) }),
      })
      avisarResultado(nota)
      onEmitida(nota.id)
    } catch (err) {
      avisarError(err, 'No se pudo emitir la nota.')
      setEnviando(false)
    }
  }

  return (
    <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>Nota de {credito ? 'crédito' : 'débito'}</DialogTitle>
        <DialogDescription>
          Sobre la {c.tipo} {c.numero} de {formatMoneda(c.totales.total)}, a nombre de {c.cliente.denominacion}.
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        <Field data-invalid={intentado && !codigo}>
          <FieldLabel htmlFor="nota-tipo">Tipo de nota</FieldLabel>
          <Select
            value={codigo ? String(codigo) : ''}
            onValueChange={(v) => {
              setCodigo(Number(v))
              setPorItem({})
            }}
          >
            <SelectTrigger id="nota-tipo" className="w-full" aria-invalid={intentado && !codigo}>
              <SelectValue placeholder="Seleccionar" />
            </SelectTrigger>
            <SelectContent>
              {opciones.map((o) => (
                // Las totales solo valen si no hay otra nota que ya rebajó el comprobante
                <SelectItem key={o.codigo} value={String(o.codigo)} disabled={credito && conImporte && TOTALES.includes(o.codigo)}>
                  {o.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {credito && codigo > 0 && <FieldDescription>{EFECTO[codigo]}</FieldDescription>}
          <FieldError errors={mostrar(errores.codigo)} />
        </Field>

        {usaItems && (
          <Field data-invalid={intentado && !!errores.items}>
            <FieldLabel>{codigo === 7 ? 'Unidades que devuelve' : 'Descuento por producto (S/ con IGV)'}</FieldLabel>
            <ul className="divide-y rounded-lg border">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{i.descripcion}</p>
                    <p className="text-xs text-muted-foreground">
                      {codigo === 7 ? `Quedan ${i.quedan} de ${i.cantidad}` : `Pagado: ${formatMoneda(i.saldo)}`}
                    </p>
                  </div>
                  <div className="w-28">
                    <Input
                      value={porItem[i.id] ?? ''}
                      onChange={(e) => setPorItem((p) => ({ ...p, [i.id]: e.target.value }))}
                      disabled={codigo === 7 ? i.quedan < 1 : i.saldo <= 0}
                      inputMode={codigo === 7 ? 'numeric' : 'decimal'}
                      placeholder="0"
                      aria-label={`${codigo === 7 ? 'Unidades' : 'Descuento'} de ${i.descripcion}`}
                      aria-invalid={!!errorItem(i)}
                      className="text-right"
                    />
                    {errorItem(i) && <p className="mt-1 text-xs text-destructive">{errorItem(i)}</p>}
                  </div>
                </li>
              ))}
            </ul>
            <FieldError errors={mostrar(errores.items)} />
          </Field>
        )}

        {usaMonto && (
          <Field data-invalid={intentado && !!errores.monto}>
            <FieldLabel htmlFor="nota-monto">Monto{conIgv ? ' con IGV' : ''} (S/)</FieldLabel>
            <Input id="nota-monto" value={monto} onChange={(e) => setMonto(e.target.value)} inputMode="decimal" placeholder="0.00" aria-invalid={intentado && !!errores.monto} />
            <FieldError errors={mostrar(errores.monto)} />
          </Field>
        )}
        {!credito && (
          <Label className="font-normal">
            <Checkbox checked={conIgv} onCheckedChange={(v) => setConIgv(v === true)} /> El monto incluye IGV
          </Label>
        )}

        <Field data-invalid={intentado && !!errores.motivo}>
          <FieldLabel htmlFor="nota-motivo">{credito && codigo === 3 ? 'Texto corregido' : 'Motivo'}</FieldLabel>
          <Input
            id="nota-motivo"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            maxLength={250}
            placeholder={codigo === 3 && credito ? 'Dice: … Debe decir: …' : 'Sale impreso en la nota'}
            aria-invalid={intentado && !!errores.motivo}
          />
          <FieldError errors={mostrar(errores.motivo)} />
        </Field>
        {c.cliente.correo && (
          <Label className="font-normal">
            <Checkbox checked={enviarCorreo} onCheckedChange={(v) => setEnviarCorreo(v === true)} /> Enviar a {c.cliente.correo}
          </Label>
        )}
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onVolver} disabled={enviando}>
          Volver
        </Button>
        <Button onClick={emitir} disabled={enviando}>
          {enviando && <Loader2Icon className="animate-spin" />} Emitir nota
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
