import { Loader2Icon, SearchIcon } from 'lucide-react'
import { type KeyboardEvent, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import { filtrar, indexar, type MedicamentoIndexado } from '@/features/medicamentos/medicamento-utils'
import { cn } from '@/lib/utils'
import { medicamentosService } from '@/services/medicamentos.service'
import type { Medicamento } from '@/types'

const MIN_LETRAS = 2
const MAX_VISIBLES = 20

interface Props {
  id?: string
  ariaLabel?: string
  autoFocus?: boolean
  placeholder?: string
  onSelect: (medicamento: Medicamento) => void
}

/** Buscador con autocompletado sobre el catálogo de medicamentos. */
export function MedicamentoAutocomplete({ id, ariaLabel, autoFocus, placeholder, onSelect }: Props) {
  const listaId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [texto, setTexto] = useState('')
  const [abierto, setAbierto] = useState(false)
  const [activo, setActivo] = useState(0)
  const [indice, setIndice] = useState<MedicamentoIndexado[] | null>(null)
  const [error, setError] = useState(false)

  const consulta = texto.trim()
  const buscable = consulta.length >= MIN_LETRAS
  const visible = abierto && buscable
  const cargando = buscable && !indice && !error
  const hallados = useMemo(() => (indice && buscable ? filtrar(indice, consulta) : []), [indice, buscable, consulta])
  const items = hallados.slice(0, MAX_VISIBLES)

  // El catálogo se descarga una sola vez; escribir solo filtra en memoria
  const cargar = useCallback(async () => {
    try {
      const medicamentos = await medicamentosService.catalogo()
      setIndice(indexar(medicamentos))
      setError(false)
    } catch {
      setError(true)
    }
  }, [])

  useEffect(() => {
    void cargar()
  }, [cargar])

  const elegir = (m: Medicamento) => {
    setTexto('')
    setAbierto(false)
    onSelect(m)
  }

  const mover = (indice: number) => {
    setActivo(indice)
    document.getElementById(`${listaId}-${indice}`)?.scrollIntoView({ block: 'nearest' })
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (visible && items[activo]) elegir(items[activo].medicamento)
    } else if (e.key === 'Escape') {
      setAbierto(false)
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && items.length) {
      e.preventDefault()
      if (!visible) return setAbierto(true)
      mover((activo + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length)
    }
  }

  return (
    <Popover open={visible} onOpenChange={setAbierto}>
      <PopoverAnchor asChild>
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={inputRef}
            id={id}
            role="combobox"
            aria-label={ariaLabel}
            aria-expanded={visible}
            aria-controls={listaId}
            aria-autocomplete="list"
            aria-activedescendant={visible && items.length ? `${listaId}-${activo}` : undefined}
            autoComplete="off"
            autoFocus={autoFocus}
            placeholder={placeholder}
            className="px-8"
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value)
              setActivo(0)
              setAbierto(true)
            }}
            onFocus={() => {
              setAbierto(true)
              if (error) {
                setError(false)
                void cargar()
              }
            }}
            onBlur={() => setAbierto(false)}
            onKeyDown={onKeyDown}
          />
          {cargando && <Loader2Icon className="absolute top-1/2 right-2.5 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />}
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-72 gap-1 p-1"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => inputRef.current?.contains(e.target as Node) && e.preventDefault()}
        // El foco se queda en el input mientras se hace clic o scroll en la lista
        onMouseDown={(e) => e.preventDefault()}
      >
        {!items.length && (
          <p role="status" className="p-2 text-muted-foreground">
            {cargando
              ? 'Cargando medicamentos…'
              : error
                ? 'No se pudo cargar el catálogo. Haz clic fuera y vuelve al buscador para reintentar.'
                : `Sin resultados para “${consulta}”.`}
          </p>
        )}
        <ul id={listaId} role="listbox" aria-label="Medicamentos" className="max-h-64 overflow-y-auto">
          {items.map(({ medicamento, nombre }, i) => (
            <li
              key={medicamento.id}
              id={`${listaId}-${i}`}
              role="option"
              aria-selected={i === activo}
              className={cn('cursor-pointer rounded-md px-2 py-1.5', i === activo && 'bg-accent text-accent-foreground')}
              onMouseEnter={() => setActivo(i)}
              onClick={() => elegir(medicamento)}
            >
              {nombre}
            </li>
          ))}
        </ul>
        {hallados.length > items.length && (
          <p className="border-t px-2 py-1.5 text-xs text-muted-foreground">
            Mostrando {items.length} de {hallados.length}. Sigue escribiendo para afinar la búsqueda.
          </p>
        )}
      </PopoverContent>
    </Popover>
  )
}
