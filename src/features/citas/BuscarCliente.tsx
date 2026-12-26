import { Loader2Icon, SearchIcon, UserPlusIcon } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { clientesService } from '@/services/clientes.service'
import type { Cliente } from '@/types'

/** Busca por documento entre los clientes registrados; si no existe, lleva al registro. */
export function BuscarCliente({ onEncontrado }: { onEncontrado: (cliente: Cliente) => void }) {
  const [documento, setDocumento] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [noRegistrado, setNoRegistrado] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function buscar(e: FormEvent) {
    e.preventDefault()
    const doc = documento.trim()
    setNoRegistrado(null)
    if (!doc) return setError('Ingresa el número de documento')
    setError(null)
    setBuscando(true)
    try {
      const cliente = await clientesService.buscarPorDocumento(doc)
      if (cliente) onEncontrado(cliente)
      else setNoRegistrado(doc)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo buscar al cliente.')
    } finally {
      setBuscando(false)
    }
  }

  return (
    <form onSubmit={buscar} className="space-y-4" noValidate>
      <Field data-invalid={!!error}>
        <FieldLabel htmlFor="buscar-documento">N° de documento del cliente</FieldLabel>
        <div className="flex max-w-2xl gap-2">
          <Input
            id="buscar-documento"
            autoComplete="off"
            placeholder="DNI, carnet de extranjería o RUC"
            className="font-mono tracking-wider"
            aria-invalid={!!error}
            value={documento}
            disabled={buscando}
            onChange={(e) => {
              setDocumento(e.target.value)
              setNoRegistrado(null)
              setError(null)
            }}
          />
          <Button type="submit" disabled={buscando}>
            {buscando ? <Loader2Icon className="animate-spin" /> : <SearchIcon />}
            Buscar
          </Button>
        </div>
        {!error && !noRegistrado && <FieldDescription>El cliente debe estar registrado para generar su cita.</FieldDescription>}
        <FieldError errors={error ? [{ message: error }] : []} />
      </Field>
      {noRegistrado && (
        <div role="status" className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            No hay ningún cliente con el documento <span className="font-mono font-medium">{noRegistrado}</span>.
          </p>
          <Button asChild variant="outline">
            <Link to={`/registro-cliente?documento=${encodeURIComponent(noRegistrado)}`}>
              <UserPlusIcon /> Registrar cliente
            </Link>
          </Button>
        </div>
      )}
    </form>
  )
}
