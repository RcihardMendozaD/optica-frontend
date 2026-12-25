import { PencilIcon, Trash2Icon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { MedicamentoAutocomplete } from '@/features/medicamentos/MedicamentoAutocomplete'
import { nombreMedicamento, PERIODO_MAX_HORAS, periodoValido } from '@/features/medicamentos/medicamento-utils'
import type { Medicamento, MedicamentoRecetado } from '@/types'

interface Props {
  value: MedicamentoRecetado[]
  onChange: (items: MedicamentoRecetado[]) => void
  /** Marca en rojo los periodos que faltan (tras intentar finalizar) */
  mostrarErrores?: boolean
  soloLectura?: boolean
}

/** Receta de medicamentos: buscador + tabla para agregar, modificar y eliminar. */
export function RecetaMedicamentos({ value, onChange, mostrarErrores, soloLectura }: Props) {
  const [editandoId, setEditandoId] = useState<number | null>(null)

  const yaExiste = (m: Medicamento) => {
    const existe = value.some((x) => x.productoId === m.id)
    if (existe) toast.info('Ese medicamento ya está en la receta.')
    return existe
  }

  const agregar = (m: Medicamento) => {
    if (!yaExiste(m)) onChange([...value, { productoId: m.id, nombre: nombreMedicamento(m), periodoHoras: null }])
  }

  const reemplazar = (id: number, m: Medicamento) => {
    if (m.id !== id) {
      if (yaExiste(m)) return
      // Es otro medicamento: el periodo anterior no se arrastra
      onChange(value.map((x) => (x.productoId === id ? { productoId: m.id, nombre: nombreMedicamento(m), periodoHoras: null } : x)))
    }
    setEditandoId(null)
  }

  const cambiarPeriodo = (id: number, texto: string) =>
    onChange(value.map((x) => (x.productoId === id ? { ...x, periodoHoras: texto === '' ? null : Number(texto) } : x)))

  return (
    <div className="space-y-3">
      {!soloLectura && (
        <Field>
          <FieldLabel htmlFor="buscar-medicamento">Receta de medicamentos</FieldLabel>
          <MedicamentoAutocomplete id="buscar-medicamento" placeholder="Escribe el nombre del medicamento…" onSelect={agregar} />
        </Field>
      )}
      {soloLectura && <p className="text-sm font-medium">Receta de medicamentos</p>}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Medicamento</TableHead>
              <TableHead className="w-44">Periodo (horas)</TableHead>
              {!soloLectura && <TableHead className="w-24 text-right">Acciones</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {!value.length && (
              <TableRow>
                <TableCell colSpan={soloLectura ? 2 : 3} className="py-5 text-center text-muted-foreground">
                  {soloLectura ? 'No se recetaron medicamentos.' : 'Aún no hay medicamentos en la receta.'}
                </TableCell>
              </TableRow>
            )}
            {value.map((m) => {
              const editando = editandoId === m.productoId
              const invalido = !periodoValido(m) && (mostrarErrores || m.periodoHoras !== null)
              return (
                <TableRow key={m.productoId}>
                  <TableCell className="min-w-56 whitespace-normal">
                    {editando ? (
                      <MedicamentoAutocomplete
                        autoFocus
                        ariaLabel={`Reemplazar ${m.nombre}`}
                        placeholder={m.nombre}
                        onSelect={(nuevo) => reemplazar(m.productoId, nuevo)}
                      />
                    ) : (
                      m.nombre
                    )}
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    {soloLectura ? (
                      `Cada ${m.periodoHoras} h`
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Cada</span>
                          <Input
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={PERIODO_MAX_HORAS}
                            step={1}
                            placeholder="8"
                            className="w-18"
                            aria-label={`Periodo en horas de ${m.nombre}`}
                            aria-invalid={invalido}
                            value={m.periodoHoras ?? ''}
                            onChange={(e) => cambiarPeriodo(m.productoId, e.target.value)}
                          />
                          <span className="text-muted-foreground">h</span>
                        </div>
                        {invalido && <p className="mt-1 text-xs text-destructive">Entero de 1 a {PERIODO_MAX_HORAS}</p>}
                      </>
                    )}
                  </TableCell>
                  {!soloLectura && (
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={editando ? 'Cancelar cambio' : `Modificar ${m.nombre}`}
                        onClick={() => setEditandoId(editando ? null : m.productoId)}
                      >
                        {editando ? <XIcon /> : <PencilIcon />}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        aria-label={`Eliminar ${m.nombre}`}
                        onClick={() => onChange(value.filter((x) => x.productoId !== m.productoId))}
                      >
                        <Trash2Icon />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
