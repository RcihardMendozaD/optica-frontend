import { CLINICA, LumedPrintLogo } from '@/components/shared/LumedLogo'
import { formatFecha, orDash } from '@/lib/format'
import type { Cliente, MedidaOjo } from '@/types'

interface FichaRefractivaDocProps {
  cliente: Cliente
  fecha: string
  receta: {
    od: MedidaOjo
    oi: MedidaOjo
    distanciaPupilar: string
    intermedia?: string
    cerca?: string
    optometrista: string
    borrador: boolean
  }
}

const cell = 'border border-slate-400 px-2 py-2 text-center'
const head = 'border border-slate-400 px-2 py-1.5 text-center font-semibold'

/** Ficha refractiva de LUMED (A5 horizontal). No incluye la lensometría. */
export function FichaRefractivaDoc({ cliente, fecha, receta }: FichaRefractivaDocProps) {
  const filas: [string, keyof MedidaOjo][] = [
    ['Esfera', 'esfera'],
    ['Cilindro', 'cilindro'],
    ['Eje', 'eje'],
    ['Adición', 'adicion'],
    ['AV · Snellen', 'agudezaVisual'],
  ]

  return (
    <div className="w-[740px] bg-white px-7 py-5 font-sans text-[12.5px] text-slate-900">
      <div className="mb-3 flex flex-col items-center">
        <LumedPrintLogo width={190} />
        {receta.borrador && <div className="mt-0.5 text-[11px] font-extrabold tracking-[0.12em]">BORRADOR</div>}
        <div className="mt-0.5 text-[11.5px] text-slate-600">
          {CLINICA.direccion} / Contacto: {CLINICA.contacto}
        </div>
        <h1 className="mt-1 text-lg font-extrabold">Ficha refractiva de LUMED</h1>
      </div>

      <div className="mb-3 leading-relaxed">
        <div>
          <strong>Nombre:</strong> {cliente.apellidos ? `${cliente.apellidos}, ${cliente.nombres}` : cliente.nombres}
        </div>
        <div className="flex justify-between gap-3">
          <span><strong>Documento:</strong> {cliente.documento}</span>
          <span><strong>Edad:</strong> {cliente.edad ? `${cliente.edad} años` : '—'}</span>
          <span><strong>Fecha:</strong> {formatFecha(fecha)}</span>
        </div>
      </div>

      <table className="mb-2 w-full border-collapse">
        <thead>
          <tr>
            <th colSpan={2} className={head} />
            {filas.map(([l]) => <th key={l} className={head}>{l}</th>)}
            <th className={head}>DIP · mm</th>
          </tr>
        </thead>
        <tbody>
          {(['od', 'oi'] as const).map((ojo, i) => (
            <tr key={ojo}>
              {i === 0 && <td rowSpan={2} className={`${cell} w-[14%] font-bold`}>Lejos</td>}
              <td className={`${cell} w-[8%] font-bold`}>{ojo.toUpperCase()}</td>
              {filas.map(([, k]) => <td key={k} className={cell}>{orDash(receta[ojo][k])}</td>)}
              {i === 0 && <td rowSpan={2} className={`${cell} font-semibold`}>{orDash(receta.distanciaPupilar)}</td>}
            </tr>
          ))}
        </tbody>
      </table>

      <table className="mb-2 w-full border-collapse">
        <tbody>
          <tr>
            <td className={`${cell} w-[26%] font-bold`}>Intermedia</td>
            <td className={cell}>{orDash(receta.intermedia)}</td>
          </tr>
        </tbody>
      </table>
      <table className="mb-8 w-full border-collapse">
        <tbody>
          <tr>
            <td className={`${cell} w-[26%] font-bold`}>Cerca</td>
            <td className={cell}>{orDash(receta.cerca)}</td>
          </tr>
        </tbody>
      </table>

      <div className="mt-6 flex justify-end">
        <div className="text-right text-xs">
          <div>
            Firma y sello: <span className="inline-block w-52 border-b border-slate-700" />
          </div>
          <div className="mt-1 text-[11px] text-slate-600">{receta.optometrista || 'Optometrista'}</div>
        </div>
      </div>
    </div>
  )
}
