import type { CitaDetalle, Lensometria, MedidaOjo, Receta, TipoLenteActual } from '@/types'

/**
 * La API guarda las medidas como números; los formularios y documentos usan
 * texto con formato clínico ("+1.25", "180°"). Aquí se convierte entre ambos.
 */
interface LenteDto {
  esfera?: number
  cilindro?: number
  eje?: number
}
interface MedidaOjoDto extends LenteDto {
  agudezaVisual?: string
}
interface LensometriaDto {
  tipoLente?: TipoLenteActual
  od: LenteDto
  oi: LenteDto
  intermedia?: string
  cerca?: string
  observacion?: string
}
export type RecetaDto = Omit<Receta, 'od' | 'oi' | 'distanciaPupilar'> & { od: MedidaOjoDto; oi: MedidaOjoDto; distanciaPupilar?: number }
export type CitaDto = Omit<CitaDetalle, 'lensometria' | 'receta'> & { lensometria?: LensometriaDto; receta?: RecetaDto }

export type RecetaInput = Omit<Receta, 'id' | 'clienteId' | 'citaId' | 'fecha' | 'doctorId' | 'optometrista'> & { doctorId: string }

const aDioptria = (n?: number) => (n === undefined ? '' : `${n > 0 ? '+' : ''}${n.toFixed(2)}`)
const aEje = (n?: number) => (n === undefined ? '' : `${n}°`)
/** Vacío o "—" significan "sin medida" */
const aNumero = (v: string) => (/\d/.test(v) ? Number(v.replace('°', '')) : null)
const aTexto = (v?: string) => (v && v !== '—' ? v : null)

const lente = (d: LenteDto) => ({ esfera: aDioptria(d.esfera), cilindro: aDioptria(d.cilindro), eje: aEje(d.eje) })
const medidaOjo = (d: MedidaOjoDto): MedidaOjo => ({ ...lente(d), agudezaVisual: d.agudezaVisual ?? '' })
const lenteDto = (l: { esfera: string; cilindro: string; eje: string }) => ({
  esfera: aNumero(l.esfera),
  cilindro: aNumero(l.cilindro),
  eje: aNumero(l.eje),
})
const medidaOjoDto = (m: MedidaOjo) => ({ ...lenteDto(m), agudezaVisual: aTexto(m.agudezaVisual) })

export const recetaDesdeDto = (r: RecetaDto): Receta => ({
  ...r,
  od: medidaOjo(r.od),
  oi: medidaOjo(r.oi),
  distanciaPupilar: r.distanciaPupilar?.toFixed(2) ?? '',
})

export function citaDesdeDto({ lensometria: l, receta: r, ...cita }: CitaDto): CitaDetalle {
  return {
    ...cita,
    ...(l && { lensometria: { ...l, od: lente(l.od), oi: lente(l.oi) } }),
    ...(r && { receta: recetaDesdeDto(r) }),
  }
}

export function optometriaADto(receta: RecetaInput, lensometria: Lensometria) {
  return {
    lensometria: {
      tipoLente: lensometria.tipoLente ?? null,
      od: lenteDto(lensometria.od),
      oi: lenteDto(lensometria.oi),
      intermedia: aTexto(lensometria.intermedia),
      cerca: aTexto(lensometria.cerca),
      observacion: aTexto(lensometria.observacion),
    },
    receta: {
      od: medidaOjoDto(receta.od),
      oi: medidaOjoDto(receta.oi),
      distanciaPupilar: aNumero(receta.distanciaPupilar),
      intermedia: aTexto(receta.intermedia),
      cerca: aTexto(receta.cerca),
      doctorId: Number(receta.doctorId),
      borrador: receta.borrador,
    },
  }
}
