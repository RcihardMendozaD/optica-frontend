import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { ApiError, onDataChange } from '@/services/http'

interface QueryState<T> {
  data: T | undefined
  loading: boolean
  error: Error | null
  refetch: () => void
}

/**
 * Carga datos desde un servicio y los vuelve a pedir cuando otro servicio
 * avisa de un cambio. Si más adelante se adopta TanStack Query, basta con
 * reemplazar este hook manteniendo la misma firma.
 */
export function useQuery<T>(fetcher: () => Promise<T>, deps: unknown[] = [], cadaMs?: number): QueryState<T> {
  const [data, setData] = useState<T>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [version, setVersion] = useState(0)
  const fetcherRef = useRef(fetcher)
  useLayoutEffect(() => {
    fetcherRef.current = fetcher
  })

  const refetch = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => onDataChange(refetch), [refetch])

  // Trae los cambios hechos desde otros equipos
  useEffect(() => {
    if (!cadaMs) return
    const id = setInterval(refetch, cadaMs)
    return () => clearInterval(id)
  }, [cadaMs, refetch])

  useEffect(() => {
    let vigente = true
    setLoading(true)
    fetcherRef
      .current()
      .then((res) => {
        if (!vigente) return
        setData(res)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!vigente) return
        const e = err instanceof Error ? err : new Error(String(err))
        setError(e)
        // Mismo id: si fallan varias consultas se ve un solo aviso. El 401 ya lo avisa http.ts
        if (!(e instanceof ApiError && e.status === 401)) toast.error(e.message, { id: 'error-carga' })
      })
      .finally(() => vigente && setLoading(false))
    return () => {
      vigente = false
    }
    // deps las define quien llama al hook (igual que en useEffect)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ...deps])

  return { data, loading, error, refetch }
}
