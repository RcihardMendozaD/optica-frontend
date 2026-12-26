import { CheckIcon, ChevronsUpDownIcon, SearchIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { formatMoneda } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Producto } from '@/types'

interface Props {
  id: string
  label: string
  placeholder: string
  /** undefined mientras se cargan */
  productos?: Producto[]
  value: string
  onChange: (id: string) => void
  /** Unidades que se van a vender: con menos stock no se puede elegir */
  cantidad: number
  error?: { message?: string }
  className?: string
}

/** Elige un producto del inventario, con buscador por código, nombre o marca. */
export function SelectorProducto({ id, label, placeholder, productos, value, onChange, cantidad, error, className }: Props) {
  const [abierto, setAbierto] = useState(false)
  const [texto, setTexto] = useState('')
  const elegido = productos?.find((p) => p.id === value)
  const palabras = texto.toLowerCase().split(/\s+/).filter(Boolean)
  const visibles = (productos ?? []).filter((p) => {
    const clave = `${p.codigo} ${p.nombre} ${p.marca}`.toLowerCase()
    return palabras.every((t) => clave.includes(t))
  })

  return (
    <Field data-invalid={!!error} className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Popover
        open={abierto}
        onOpenChange={(o) => {
          setAbierto(o)
          setTexto('')
        }}
      >
        <PopoverTrigger asChild>
          <Button id={id} type="button" variant="outline" aria-invalid={!!error} className="w-full justify-between font-normal">
            <span className={cn('truncate', !elegido && 'text-muted-foreground')}>
              {elegido ? `${elegido.codigo} · ${elegido.nombre} · ${formatMoneda(elegido.precio)}` : placeholder}
            </span>
            <ChevronsUpDownIcon className="text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-72">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Código, nombre o marca…" aria-label={`Buscar ${label.toLowerCase()}`} className="pl-8" />
          </div>
          <ul className="max-h-64 overflow-y-auto">
            {visibles.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  disabled={p.stock < cantidad}
                  aria-pressed={p.id === value}
                  onClick={() => {
                    onChange(p.id)
                    setAbierto(false)
                  }}
                  className="flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left outline-none hover:bg-accent focus-visible:bg-accent disabled:pointer-events-none disabled:opacity-50"
                >
                  <CheckIcon className={cn('size-4 shrink-0', p.id !== value && 'invisible')} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{p.nombre}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {p.codigo} · {p.marca}
                    </span>
                  </span>
                  <span className="shrink-0 text-right tabular-nums">
                    <span className="block">{formatMoneda(p.precio)}</span>
                    <span className="block text-xs text-muted-foreground">{p.stock === 0 ? 'Agotado' : `Stock: ${p.stock}`}</span>
                  </span>
                </button>
              </li>
            ))}
            {!visibles.length && (
              <li className="py-6 text-center text-muted-foreground">
                {!productos ? 'Cargando inventario…' : productos.length ? 'No hay resultados.' : 'No hay productos de esta categoría en el inventario.'}
              </li>
            )}
          </ul>
        </PopoverContent>
      </Popover>
      <FieldError errors={[error]} />
    </Field>
  )
}
