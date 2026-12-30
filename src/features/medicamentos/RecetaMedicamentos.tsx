import { PencilIcon, PillIcon, Trash2Icon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Seccion } from '@/components/shared/Seccion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { MedicamentoAutocomplete } from '@/features/medicamentos/MedicamentoAutocomplete'
import { DOSIS, DOSIS_MAX, dosisValida, nombreMedicamento, PERIODO_MAX_HORAS, periodoValido } from '@/features/medicamentos/medicamento-utils'
import type { Medicamento, MedicamentoRecetado } from '@/types'

interface Props {
  value: MedicamentoRecetado[]
  onChange: (items: MedicamentoRecetado[]) => void
  /** Marca en rojo las dosis y los periodos que faltan (tras intentar derivar al paciente) */
  mostrarErrores?: boolean
}

/** Receta de medicamentos: buscador + tabla para agregar, modificar y eliminar. */
export function RecetaMedicamentos({ value, onChange, mostrarErrores }: Props) {
  const [editandoId, setEditandoId] = useState<number | null>(null)

  const yaExiste = (m: Medicamento) => {
    const existe = value.some((x) => x.productoId === m.id)
    if (existe) toast.info('Ese medicamento ya está en la receta.')
    return existe
  }

  const agregar = (m: Medicamento) => {
    if (!yaExiste(m)) onChange([...value, { productoId: m.id, nombre: nombreMedicamento(m), dosis: '', periodoHoras: null }])
  }

  const reemplazar = (id: number, m: Medicamento) => {
    if (m.id !== id) {
      if (yaExiste(m)) return
      // Es otro medicamento: la dosis y el periodo anteriores no se arrastran
      onChange(value.map((x) => (x.productoId === id ? { productoId: m.id, nombre: nombreMedicamento(m), dosis: '', periodoHoras: null } : x)))
    }
    setEditandoId(null)
  }

  const cambiarPeriodo = (id: number, texto: string) =>
    onChange(value.map((x) => (x.productoId === id ? { ...x, periodoHoras: texto === '' ? null : Number(texto) } : x)))

  const cambiarDosis = (id: number, dosis: string) => onChange(value.map((x) => (x.productoId === id ? { ...x, dosis } : x)))

  return (
    <Seccion titulo="Receta de medicamentos" icon={PillIcon}>
      <MedicamentoAutocomplete
        id="buscar-medicamento"
        ariaLabel="Receta de medicamentos"
        placeholder="Escribe el nombre del medicamento…"
        onSelect={agregar}
      />

      <datalist id="dosis">
        {DOSIS.map((d) => (
          <option key={d} value={d} />
        ))}
      </datalist>
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Medicamento</TableHead>
              <TableHead className="w-44">Dosis</TableHead>
              <TableHead className="w-36">Periodo (horas)</TableHead>
              <TableHead className="w-24 text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!value.length && (
              <TableRow>
                <TableCell colSpan={4} className="py-5 text-center text-muted-foreground">
                  Aún no hay medicamentos en la receta.
                </TableCell>
              </TableRow>
            )}
            {value.map((m) => {
              const editando = editandoId === m.productoId
              const sinDosis = !!mostrarErrores && !dosisValida(m)
              const invalido = !periodoValido(m) && (mostrarErrores || m.periodoHoras !== null)
              return (
                <TableRow key={m.productoId}>
                  <TableCell className="min-w-40 whitespace-normal">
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
                  <TableCell className="min-w-40 whitespace-normal">
                    <Input
                      list="dosis"
                      maxLength={DOSIS_MAX}
                      placeholder="1 pastilla"
                      aria-label={`Dosis de ${m.nombre}`}
                      aria-invalid={sinDosis}
                      value={m.dosis ?? ''}
                      onChange={(e) => cambiarDosis(m.productoId, e.target.value)}
                    />
                    {sinDosis && <p className="mt-1 text-xs text-destructive">Indica la dosis</p>}
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Cada</span>
                      <Input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={PERIODO_MAX_HORAS}
                        step={1}
                        placeholder="8"
                        className="w-16"
                        aria-label={`Periodo en horas de ${m.nombre}`}
                        aria-invalid={invalido}
                        value={m.periodoHoras ?? ''}
                        onChange={(e) => cambiarPeriodo(m.productoId, e.target.value)}
                      />
                      <span className="text-muted-foreground">h</span>
                    </div>
                    {invalido && <p className="mt-1 text-xs text-destructive">Entero de 1 a {PERIODO_MAX_HORAS}</p>}
                  </TableCell>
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
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </Seccion>
  )
}
