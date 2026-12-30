import type { Medicamento, MedicamentoRecetado } from '@/types'

export const PERIODO_MAX_HORAS = 168

/** Las palabras con números (3A, B12, 3DT) son códigos: se dejan como vienen. */
const porPalabra = (texto: string, fn: (palabra: string) => string) =>
  texto
    .trim()
    .split(/\s+/)
    .map((p) => (/\d/.test(p) ? p : fn(p.toLowerCase())))
    .join(' ')

/** "diclofenaco de sodio" + "0.1 %" + "3A OFTENO" → "Diclofenaco de sodio 0.1% (3A Ofteno)" */
export function nombreMedicamento(m: Medicamento): string {
  const ifa = porPalabra(m.nombre_ifa, (p) => p).replace(/^\p{L}/u, (c) => c.toUpperCase())
  const concentracion = m.concentracion?.trim().replace(/\s+%/g, '%')
  const comercial = porPalabra(m.nombre_producto, (p) => p.replace(/\p{L}+/gu, (s) => s[0].toUpperCase() + s.slice(1)))
  return [ifa, concentracion, `(${comercial})`].filter(Boolean).join(' ')
}

export const periodoValido = (m: MedicamentoRecetado) =>
  m.periodoHoras !== null && Number.isInteger(m.periodoHoras) && m.periodoHoras >= 1 && m.periodoHoras <= PERIODO_MAX_HORAS

export const DOSIS_MAX = 60
export const dosisValida = (m: MedicamentoRecetado) => !!m.dosis?.trim()

/** Sugerencias: también se puede escribir otra */
export const DOSIS = [
  '1 pastilla',
  '½ pastilla',
  '2 pastillas',
  '1 cápsula',
  '1 gota en cada ojo',
  '2 gotas en cada ojo',
  '1 gota en el ojo derecho',
  '1 gota en el ojo izquierdo',
  'Una capa fina de ungüento',
  '5 ml',
  '10 ml',
  '1 sobre',
  '1 ampolla',
]

/** "1 pastilla cada 8 h" */
export const indicacion = (m: MedicamentoRecetado) =>
  [m.dosis, m.periodoHoras && `cada ${m.periodoHoras} h`].filter(Boolean).join(' ')

/** Minúsculas y sin tildes, para comparar lo que se escribe con el catálogo */
const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()

export interface MedicamentoIndexado {
  medicamento: Medicamento
  nombre: string
  clave: string
}

export const indexar = (medicamentos: Medicamento[]): MedicamentoIndexado[] =>
  medicamentos.map((medicamento) => {
    const nombre = nombreMedicamento(medicamento)
    return { medicamento, nombre, clave: normalizar(nombre) }
  })

/** Coincide si el nombre contiene todas las palabras; primero los que empiezan con lo escrito. */
export function filtrar(indice: MedicamentoIndexado[], texto: string): MedicamentoIndexado[] {
  const consulta = normalizar(texto.trim())
  const palabras = consulta.split(/\s+/)
  const hallados = indice.filter((m) => palabras.every((p) => m.clave.includes(p)))
  const empieza = (m: MedicamentoIndexado) => m.clave.startsWith(consulta)
  return [...hallados.filter(empieza), ...hallados.filter((m) => !empieza(m))]
}
