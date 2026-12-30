/** Estructuras del examen físico oftalmológico (mismo orden que el HTML original). */
export interface EstructuraExamen {
  id: string
  label: string
  opciones: string[]
  /** Texto cuando no hay hallazgos; si falta, NORMAL */
  normal?: string
  /** Medida que se escribe aparte, haya o no hallazgos */
  medida?: string
}

export const NORMAL = 'Sin alteraciones'

export const ESTRUCTURAS: EstructuraExamen[] = [
  { id: 'parpados', label: '1. Párpados', opciones: ['Dermatochalasis', 'Blefarochalasis', 'Blefaroptosis', 'Entropión', 'Ectropión', 'Chalazión', 'Orzuelo'] },
  { id: 'pestanas', label: '2. Pestañas', opciones: ['Triquiasis', 'Distiquiasis', 'Madarosis', 'Blefaritis escamosa', 'Blefaritis seborreica', 'Poliosis'] },
  { id: 'superficie', label: '3. Superficie ocular', opciones: ['Ojo seco / Disfunción lagrimal', 'Hiperemia difusa', 'Queratoconjuntivitis seca', 'BUT disminuido', 'Tinción corneal positiva'] },
  { id: 'conjuntiva', label: '4. Conjuntiva', opciones: ['Hiperemia conjuntival', 'Pterigión', 'Pinguécula', 'Quemosis', 'Hemorragia subconjuntival', 'Papilas', 'Folículos'] },
  { id: 'cornea', label: '5. Córnea', opciones: ['Transparente', 'Edema corneal', 'Úlcera corneal', 'Opacidad / Leucoma', 'Queratitis punteada', 'Cuerpo extraño', 'Gerontoxon'] },
  { id: 'camara', label: '6. Cámara anterior', opciones: ['Formada', 'Estrecha', 'Plana', 'Tyndall (+)', 'Hipopión', 'Hifema', 'Flare'] },
  { id: 'iris', label: '7. Iris', opciones: ['Normotrófico', 'Sinequias posteriores', 'Rubeosis iridis', 'Atrofia de iris', 'Iridectomía', 'Anisocoria'] },
  { id: 'cristalino', label: '8. Cristalino', opciones: ['Catarata cortical', 'Catarata nuclear', 'Catarata subcapsular posterior', 'Pseudofaquia (LIO)', 'Afaquia', 'Subluxación'] },
]

/** 10. Fondo de ojo, dividido en sub-estructuras */
export const FONDO_DE_OJO: EstructuraExamen[] = [
  { id: 'fondo_papila', label: 'Papila óptica', normal: 'Papila de bordes definidos', medida: 'RCD', opciones: ['Edema de papila', 'Excavación papilar aumentada', 'Palidez papilar', 'Bordes borrosos', 'Neovascularización papilar'] },
  { id: 'fondo_macula', label: 'Mácula', opciones: ['Drusas', 'Edema macular', 'Hemorragia macular', 'Membrana epirretiniana', 'Agujero macular', 'DMAE'] },
  { id: 'fondo_retina', label: 'Retina periférica', normal: 'Retina aplicada', opciones: ['Desgarro retiniano', 'Desprendimiento de retina', 'Hemorragias en llama', 'Exudados duros/blandos', 'Retinopatía diabética'] },
  { id: 'fondo_av', label: 'Relación arteria/vena', normal: '2/3', opciones: ['Estrechamiento arteriolar', 'Cruces A-V patológicos', 'Ingurgitación venosa', 'Tortuosidad vascular'] },
]

export const METODOS_PIO = [
  { value: 'Goldmann', label: 'Tonometría de aplanación (Goldmann)' },
  { value: 'Aire / Neumático', label: 'Tonometría de aire / neumático' },
  { value: 'Rebote (iCare)', label: 'Tonometría de rebote (iCare)' },
  { value: 'Digital', label: 'Digitopresión' },
] as const

export const CIE10: { codigo: string; descripcion: string }[] = [
  { codigo: 'H00.0', descripcion: 'Orzuelo y otras inflamaciones profundas del párpado' },
  { codigo: 'H00.1', descripcion: 'Chalazión' },
  { codigo: 'H01.0', descripcion: 'Blefaritis' },
  { codigo: 'H02.0', descripcion: 'Entropión y triquiasis palpebral' },
  { codigo: 'H02.1', descripcion: 'Ectropión del párpado' },
  { codigo: 'H02.3', descripcion: 'Blefarochalasis' },
  { codigo: 'H02.4', descripcion: 'Ptosis del párpado (Blefaroptosis)' },
  { codigo: 'H04.1', descripcion: 'Otros trastornos de la glándula lagrimal (Síndrome de ojo seco)' },
  { codigo: 'H10.1', descripcion: 'Conjuntivitis atópica aguda / alérgica' },
  { codigo: 'H10.9', descripcion: 'Conjuntivitis, no especificada' },
  { codigo: 'H11.0', descripcion: 'Pterigión' },
  { codigo: 'H11.1', descripcion: 'Degeneraciones y depósitos conjuntivales (Pinguécula)' },
  { codigo: 'H11.3', descripcion: 'Hemorragia conjuntival' },
  { codigo: 'H16.0', descripcion: 'Úlcera de la córnea' },
  { codigo: 'H16.2', descripcion: 'Queratoconjuntivitis' },
  { codigo: 'H25.9', descripcion: 'Catarata senil, no especificada' },
  { codigo: 'H26.9', descripcion: 'Catarata, no especificada' },
  { codigo: 'H33.0', descripcion: 'Desprendimiento de la retina con ruptura retiniana' },
  { codigo: 'H35.3', descripcion: 'Degeneración de la mácula y del polo posterior (DMAE)' },
  { codigo: 'H36.0', descripcion: 'Retinopatía diabética' },
  { codigo: 'H40.1', descripcion: 'Glaucoma primario de ángulo abierto' },
  { codigo: 'H40.2', descripcion: 'Glaucoma primario de ángulo cerrado' },
  { codigo: 'H40.9', descripcion: 'Glaucoma, no especificado' },
  { codigo: 'H47.1', descripcion: 'Papiledema, no especificado' },
  { codigo: 'H52.0', descripcion: 'Hipermetropía' },
  { codigo: 'H52.1', descripcion: 'Miopía' },
  { codigo: 'H52.2', descripcion: 'Astigmatismo' },
  { codigo: 'H52.4', descripcion: 'Presbicia' },
  { codigo: 'H53.0', descripcion: 'Ambliopía ex anopsia' },
  { codigo: 'H54.9', descripcion: 'Deficiencia visual no especificada' },
]

/** Catálogo de procedimientos (CPMS) */
export const CPMS: string[] = [
  '92004 - Consulta oftalmológica integral / Paciente nuevo',
  '92014 - Consulta oftalmológica de seguimiento',
  '92015 - Determinación de estado refractivo (Refracción)',
  '92020 - Gonioscopia',
  '92025 - Topografía corneal computarizada',
  '92065 - Terapia ortóptica y pleóptica',
  '92081 - Campo visual computarizado (Perimetría limitada)',
  '92082 - Campo visual computarizado (Perimetría intermedia)',
  '92083 - Campo visual computarizado (Perimetría extendida / Glaucoma)',
  '92100 - Tonometría seriada / Curva de presión intraocular',
  '92132 - OCT de segmento anterior',
  '92133 - OCT de nervio óptico (Glaucoma)',
  '92134 - OCT de mácula / retina',
  '92225 - Oftalmoscopia indirecta con dibujo de retina',
  '92235 - Angiografía fluoresceínica de retina',
  '92250 - Retinografía / Fotografía de fondo de ojo',
  '92285 - Fotografía de segmento anterior',
  '92286 - Microscopía especular (Recuento endotelial)',
  '76512 - Ecografía ocular modo B',
  '76514 - Paquimetría corneal',
  '76519 - Biometría ocular / Cálculo de LIO',
  '65222 - Extracción de cuerpo extraño corneal con lámpara de hendidura',
  '65426 - Escisión de pterigión con autoinjerto conjuntival',
  '66761 - Iridotomía láser YAG',
  '66821 - Capsulotomía posterior láser YAG',
  '66984 - Facoemulsificación de catarata + LIO',
  '67028 - Inyección intravítrea de antiangiogénico',
  '67800 - Escisión de chalazión',
]
