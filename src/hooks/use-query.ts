import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { onDataChange } from '@/services/http'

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
export function useQuery<T>(fetcher: () => Promise<T>, deps: unknown[] = []): QueryState<T> {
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
      .catch((err: unknown) => vigente && setError(err instanceof Error ? err : new Error(String(err))))
      .finally(() => vigente && setLoading(false))
    return () => {
      vigente = false
    }
    // deps las define quien llama al hook (igual que en useEffect)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ...deps])

  return { data, loading, error, refetch }
}
