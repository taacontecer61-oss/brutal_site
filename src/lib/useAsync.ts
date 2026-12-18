import { useEffect, useState } from 'react'

interface State<T> {
  key: string
  data?: T
  error?: unknown
}

interface Options {
  /** Mantém o último resultado visível enquanto chega uma resposta nova. */
  keepPrevious?: boolean
  /** Quando falso, não dispara o pedido. */
  enabled?: boolean
}

/**
 * Executa uma função assíncrona sempre que `deps` mudar.
 * `loading` é verdadeiro até existir resultado (ou erro) para as dependências actuais.
 * Com `keepPrevious`, o resultado anterior permanece durante o pedido seguinte.
 */
export function useAsync<T>(
  fn: () => Promise<T>,
  deps: ReadonlyArray<string | number | boolean | null | undefined>,
  options?: Options,
): { data: T | undefined; loading: boolean; error: unknown; refreshing: boolean } {
  const key = JSON.stringify(deps)
  const enabled = options?.enabled !== false
  const keepPrevious = options?.keepPrevious === true
  const [state, setState] = useState<State<T>>({ key: '' })

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    fn().then(
      (data) => {
        if (!cancelled) setState({ key, data })
      },
      (error: unknown) => {
        if (!cancelled) {
          setState((prev) => ({
            key,
            error,
            data: keepPrevious ? prev.data : undefined,
          }))
        }
      },
    )
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled])

  const current = state.key === key
  const pending = enabled && !current
  const previous = keepPrevious && pending ? state.data : undefined
  return {
    data: current ? state.data : previous,
    loading: pending,
    error: current ? state.error : undefined,
    refreshing: Boolean(pending && previous !== undefined),
  }
}
