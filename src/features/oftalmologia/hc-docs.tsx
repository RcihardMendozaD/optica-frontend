import type { ReactNode } from 'react'
import { CLINICA, LumedLogo } from '@/components/shared/LumedLogo'
import { indicacion } from '@/features/medicamentos/medicamento-utils'
import { ESTRUCTURAS, FONDO_DE_OJO } from '@/features/oftalmologia/catalogos'
import { type HistoriaClinicaValues, resumenHallazgo } from '@/features/oftalmologia/hc-schema'
import { formatFecha, orDash } from '@/lib/format'
import type { MedicamentoRecetado, MedidaOjo } from '@/types'

/**
 * Documentos A4 que se imprimen desde Oftalmología. Usan colores fijos
 * (no los del tema) para que la impresión sea igual en modo claro u oscuro.
 */

const td = 'border border-slate-300 px-2 py-1'
const tdLabel = `${td} bg-slate-50 font-semibold`

function Hoja({ titulo, fecha, extra, children }: { titulo: string; fecha: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <div className="w-[794px] bg-white p-7 font-sans text-xs leading-relaxed text-slate-900">
      <div className="mb-4 flex items-center justify-between border-b-[3px] border-[#1e3a6e] pb-3">
        <div className="flex items-center gap-3">
          <LumedLogo className="w-[160px]" />
          <div>
            <h1 className="text-[17px] font-bold text-[#1e3a6e]">{titulo}</h1>
            <p className="text-[11px] text-slate-600">
              {CLINICA.direccion} / Contacto: {CLINICA.contacto}
            </p>
          </div>
        </div>
        <div className="text-right text-[11px]">
          <div>
            <strong>Fecha:</strong> {formatFecha(fecha)}
          </div>
          {extra}
        </div>
      </div>
      {children}
    </div>
  )
}

function Seccion({ children }: { children: ReactNode }) {
  return <div className="mt-3 mb-1.5 border-l-4 border-[#1e3a6e] bg-[#e8eef8] px-2.5 py-1 text-[11.5px] font-bold">{children}</div>
}

function Lista({ items, vacio = '—' }: { items: string[]; vacio?: string }) {
  if (!items.length) return <div className="text-slate-400">{vacio}</div>
  return (
    <>
      {items.map((t, i) => (
        <div key={i} className="border-b border-dashed border-slate-300 py-1">
          <strong>{i + 1}.</strong> {t || '\u00a0'}
        </div>
      ))}
    </>
  )
}

function Firma({ firma, recuadro = false }: { firma?: string | null; recuadro?: boolean }) {
  return (
    <div className="mt-6 flex justify-center">
      <div className="w-64 text-center">
        {firma ? (
          <img src={firma} alt="Firma del profesional" className="mx-auto block max-h-[70px]" />
        ) : (
          <div className={recuadro ? 'mb-1.5 h-20 rounded-md border border-dashed border-slate-300' : 'h-16'} />
        )}
        <div className="border-t border-slate-600 pt-1 text-[11.5px] font-semibold">Firma y sello del profesional</div>
      </div>
    </div>
  )
}

const diagnosticosTexto = (v: HistoriaClinicaValues) =>
  v.diagnosticos
    .filter((d) => d.descripcion.trim() || d.codigo.trim())
    .map((d) => `${d.descripcion.trim() || '—'}${d.codigo.trim() ? ` (${d.codigo.trim().toUpperCase()})` : ''}`)

function Paciente({ v }: { v: HistoriaClinicaValues }) {
  return (
    <div className="mb-4 rounded-md border border-slate-300 bg-slate-50 px-3 py-2.5 text-[13px]">
      <strong>Paciente:</strong> {orDash(v.paciente.nombre)}
    </div>
  )
}

export function HistoriaClinicaDoc({ v, firma }: { v: HistoriaClinicaValues; firma: string | null }) {
  const filaOjo = (ojo: MedidaOjo) =>
    (['esfera', 'cilindro', 'eje', 'agudezaVisual'] as const).map((k) => (
      <td key={k} className={`${td} text-center`}>
        {orDash(ojo[k])}
      </td>
    ))

  return (
    <Hoja titulo="HISTORIA CLÍNICA OFTALMOLÓGICA" fecha={v.fechaAtencion} extra={<div><strong>N° HC:</strong> {orDash(v.paciente.numeroHistoria)}</div>}>
      <div className="mb-3 grid grid-cols-3 gap-x-3 gap-y-1 rounded-md border border-slate-300 bg-slate-50 px-3 py-2">
        <div className="col-span-2"><strong>Paciente:</strong> {orDash(v.paciente.nombre)}</div>
        <div><strong>DNI:</strong> {orDash(v.paciente.documento)}</div>
        <div><strong>Edad:</strong> {orDash(v.paciente.edad)}</div>
        <div><strong>Sexo:</strong> {orDash(v.paciente.sexo)}</div>
        <div><strong>Teléfono:</strong> {orDash(v.paciente.telefono)}</div>
        <div className="col-span-3"><strong>Ocupación:</strong> {orDash(v.paciente.ocupacion)}</div>
      </div>

      <Seccion>REFRACCIÓN SUBJETIVA</Seccion>
      <table className="w-full border-collapse text-center text-[11.5px]">
        <thead>
          <tr className="bg-slate-100">
            <th colSpan={2} className={td}>Distancia</th>
            {['Esfera', 'Cilindro', 'Eje', 'AV · Snellen', 'DIP · mm'].map((h) => <th key={h} className={td}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td rowSpan={2} className={`${td} font-bold`}>Lejos</td>
            <td className={`${td} font-bold`}>OD</td>
            {filaOjo(v.rx.od)}
            <td rowSpan={2} className={`${td} font-bold`}>{orDash(v.rx.distanciaPupilar)}</td>
          </tr>
          <tr>
            <td className={`${td} font-bold`}>OI</td>
            {filaOjo(v.rx.oi)}
          </tr>
          <tr>
            <td colSpan={2} className={`${td} font-bold`}>Intermedia</td>
            <td colSpan={5} className={td}>{orDash(v.rx.intermedia)}</td>
          </tr>
          <tr>
            <td colSpan={2} className={`${td} font-bold`}>Cerca</td>
            <td colSpan={5} className={td}>{orDash(v.rx.cerca)}</td>
          </tr>
        </tbody>
      </table>

      <Seccion>I. ANAMNESIS</Seccion>
      <div className="rounded-md border border-slate-200 p-2">
        <div><strong>Motivo:</strong> {orDash(v.anamnesis.motivo)}</div>
        <div><strong>Ant. patológicos:</strong> {orDash(v.anamnesis.patologicos)}</div>
        <div><strong>Ant. quirúrgicos:</strong> {orDash(v.anamnesis.quirurgicos)}</div>
        <div className="text-rose-700"><strong>RAMs:</strong> {orDash(v.anamnesis.rams)}</div>
      </div>

      <Seccion>II. EXAMEN FÍSICO OFTALMOLÓGICO</Seccion>
      <table className="w-full border-collapse text-[11.5px]">
        <thead>
          <tr className="bg-slate-100 text-left">
            <th className={`${td} w-[30%]`}>Estructura</th>
            <th className={`${td} w-[35%]`}>OD</th>
            <th className={`${td} w-[35%]`}>OI</th>
          </tr>
        </thead>
        <tbody>
          {ESTRUCTURAS.map((e) => (
            <tr key={e.id}>
              <td className={tdLabel}>{e.label}</td>
              <td className={td}>{resumenHallazgo(e, v.examen[`${e.id}_od`])}</td>
              <td className={td}>{resumenHallazgo(e, v.examen[`${e.id}_oi`])}</td>
            </tr>
          ))}
          <tr>
            <td className={tdLabel}>9. Presión intraocular ({v.pio.metodo})</td>
            <td className={td}>{orDash(v.pio.od)} mmHg</td>
            <td className={td}>{orDash(v.pio.oi)} mmHg</td>
          </tr>
          {FONDO_DE_OJO.map((e) => (
            <tr key={e.id}>
              <td className={tdLabel}>Fondo de ojo — {e.label}</td>
              <td className={td}>{resumenHallazgo(e, v.examen[`${e.id}_od`])}</td>
              <td className={td}>{resumenHallazgo(e, v.examen[`${e.id}_oi`])}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Seccion>III. DIAGNÓSTICOS (CIE-10)</Seccion>
      <Lista items={diagnosticosTexto(v)} />

      <Seccion>IV. PLAN DE TRABAJO</Seccion>
      <div className="my-1 text-[11px] font-bold">a) Indicaciones médicas</div>
      <Lista items={v.indicaciones.map((i) => i.texto.trim())} />
      <div className="mt-2 mb-1 text-[11px] font-bold">b) Procedimientos / exámenes auxiliares (CPMS)</div>
      <Lista items={v.procedimientos.map((p) => p.texto.trim())} />

      <Firma firma={firma} />
    </Hoja>
  )
}

export function RecetaMedicaDoc({ v, medicamentos }: { v: HistoriaClinicaValues; medicamentos: MedicamentoRecetado[] }) {
  return (
    <Hoja titulo="RECETA MÉDICA OFTALMOLÓGICA" fecha={v.fechaAtencion}>
      <Paciente v={v} />
      <Seccion>DIAGNÓSTICO(S)</Seccion>
      <Lista items={diagnosticosTexto(v)} />
      {medicamentos.length > 0 && (
        <>
          <Seccion>MEDICAMENTOS (Rp.)</Seccion>
          <div className="text-[12.5px]">
            <Lista items={medicamentos.map((m) => `${m.nombre}: ${indicacion(m)}`)} />
          </div>
        </>
      )}
      <Seccion>{medicamentos.length > 0 ? 'INDICACIONES MÉDICAS' : 'INDICACIONES MÉDICAS (Rp.)'}</Seccion>
      <div className="min-h-32 text-[12.5px]">
        <Lista items={v.indicaciones.map((i) => i.texto.trim())} />
      </div>
      <Firma recuadro />
    </Hoja>
  )
}

export function SolicitudProcedimientosDoc({ v }: { v: HistoriaClinicaValues }) {
  return (
    <Hoja titulo="SOLICITUD DE PROCEDIMIENTOS / EXÁMENES" fecha={v.fechaAtencion}>
      <Paciente v={v} />
      <Seccion>DIAGNÓSTICO(S)</Seccion>
      <Lista items={diagnosticosTexto(v)} />
      <Seccion>PROCEDIMIENTOS / EXÁMENES SOLICITADOS (CPMS)</Seccion>
      <div className="min-h-32 text-[12.5px]">
        <Lista items={v.procedimientos.map((p) => p.texto.trim())} />
      </div>
      <Firma recuadro />
    </Hoja>
  )
}
