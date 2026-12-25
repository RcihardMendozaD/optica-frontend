import { CLINICA, LumedPrintLogo } from '@/components/shared/LumedLogo'
import type { OrdenValues } from '@/features/ordenes/orden-schema'
import { formatFecha, nombreCompleto, orDash } from '@/lib/format'
import type { Cliente, Receta } from '@/types'

interface Props {
  numero: string
  fecha: string
  cliente: Cliente
  receta?: Receta
  orden: OrdenValues
}

const td = 'border border-slate-300 px-2.5 py-2'

/** Orden de laboratorio para el fabricante (A4). */
export function OrdenLaboratorioDoc({ numero, fecha, cliente, receta, orden }: Props) {
  const ojo = (o: 'od' | 'oi') =>
    receta
      ? `ESF ${orDash(receta[o].esfera)} | CIL ${orDash(receta[o].cilindro)} | EJE ${orDash(receta[o].eje)} | ADD ${orDash(receta[o].adicion)} | AV ${orDash(receta[o].agudezaVisual)}`
      : '—'

  const filas: [string, string][] = [
    ['Tipo de montura', orden.montura],
    ['Código / modelo', orDash(orden.modeloMontura)],
    ['Tipo de lentes', orden.tipoLente],
    ['Material', orden.material],
    ['Tratamientos', orden.tratamientos.join(', ') || 'Ninguno'],
    ['Observaciones para el taller', orDash(orden.observaciones)],
  ]

  return (
    <div className="w-[760px] bg-white p-7 font-sans text-xs text-slate-900">
      <div className="mb-5 flex items-center justify-between border-b-2 border-[#1e3a6e] pb-3">
        <div className="flex items-center gap-3">
          <LumedPrintLogo width={130} />
          <div>
            <h1 className="text-base font-bold text-[#1e3a6e]">ÓPTICA · Orden de laboratorio</h1>
            <p className="text-[11px] text-slate-500">Para el fabricante · {CLINICA.direccion}</p>
          </div>
        </div>
        <div className="text-right text-[11px] text-slate-600">
          Fecha: {formatFecha(fecha)}
          <br />
          Orden: <strong>#{numero}</strong>
        </div>
      </div>

      <p className="mb-3 text-[13px]">
        <strong>Paciente:</strong> {nombreCompleto(cliente)} · <strong>Doc.:</strong> {cliente.documento} · <strong>Tel.:</strong> {cliente.telefono}
      </p>

      <div className="mb-4 space-y-0.5 rounded-md border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs">
        <div><strong>OD:</strong> {ojo('od')}</div>
        <div><strong>OI:</strong> {ojo('oi')}</div>
        <div>
          <strong>DIP:</strong> {orDash(receta?.distanciaPupilar)} mm · <strong>Intermedia:</strong> {orDash(receta?.intermedia)} ·{' '}
          <strong>Cerca:</strong> {orDash(receta?.cerca)} · <strong>Altura:</strong> {orDash(orden.alturaPupilar)}
        </div>
      </div>

      <table className="w-full border-collapse">
        <tbody>
          {filas.map(([k, v]) => (
            <tr key={k}>
              <td className={`${td} w-[35%] bg-slate-50 font-semibold`}>{k}</td>
              <td className={td}>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
