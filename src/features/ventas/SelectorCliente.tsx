import { SearchIcon, UserSearchIcon } from 'lucide-react'
import { useState } from 'react'
import { PacienteInfo } from '@/components/shared/PacienteInfo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { textoPaciente } from '@/lib/format'
import type { Cliente } from '@/types'

const MAXIMO = 30

/** Busca un cliente registrado por nombre o documento. */
export function SelectorCliente({ clientes, onElegir }: { clientes?: Cliente[]; onElegir: (c: Cliente) => void }) {
  const [abierto, setAbierto] = useState(false)
  const [texto, setTexto] = useState('')
  const palabras = texto.toLowerCase().split(/\s+/).filter(Boolean)
  const visibles = (clientes ?? []).filter((c) => palabras.every((p) => textoPaciente(c).toLowerCase().includes(p))).slice(0, MAXIMO)

  return (
    <Popover
      open={abierto}
      onOpenChange={(o) => {
        setAbierto(o)
        setTexto('')
      }}
    >
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <UserSearchIcon /> Cliente registrado
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Nombre o documento…" aria-label="Buscar cliente" className="pl-8" />
        </div>
        <ul className="max-h-64 overflow-y-auto">
          {visibles.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className="w-full rounded-md px-2 py-1.5 text-left outline-none hover:bg-accent focus-visible:bg-accent"
                onClick={() => {
                  onElegir(c)
                  setAbierto(false)
                }}
              >
                <PacienteInfo cliente={c} />
              </button>
            </li>
          ))}
          {!visibles.length && <li className="py-6 text-center text-muted-foreground">{clientes ? 'No hay resultados.' : 'Cargando clientes…'}</li>}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
