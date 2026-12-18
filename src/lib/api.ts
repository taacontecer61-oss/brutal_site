/**
 * Cliente HTTP mínimo para a API pública (/api/public/*).
 * Leituras públicas: sem cookies nem credenciais.
 *
 * Em desenvolvimento o Vite faz proxy de /api e /media para https://api.kwanzanews.com.
 * No build de produção, VITE_API_URL aponta o site directamente para a API online.
 */
const configured = (import.meta.env.VITE_API_URL as string | undefined)
  ?.trim()
  .replace(/\/$/, '')
export const API_URL = configured || ''

/** Falha de rede / timeout (a API não respondeu). */
export class NetworkError extends Error {
  constructor(message = 'Não foi possível contactar a API.') {
    super(message)
    this.name = 'NetworkError'
  }
}

/** Resposta HTTP não-2xx. */
export class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }

  get isServerError() {
    return this.status >= 500
  }
}

/** true quando faz sentido recorrer aos dados locais (API inacessível ou 5xx). */
export function isUnavailable(error: unknown): boolean {
  return (
    error instanceof NetworkError ||
    (error instanceof ApiError && error.isServerError)
  )
}

/** Prefixa caminhos de multimédia (/media/...) com a origem da API, se configurada. */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null
  const trimmed = path.trim()
  if (!trimmed || trimmed.startsWith('//') || trimmed.includes('\\')) return null
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
      if (parsed.username || parsed.password) return null
      return parsed.toString()
    } catch {
      return null
    }
  }
  if (!trimmed.startsWith('/')) return `${API_URL}/${trimmed}`
  return `${API_URL}${trimmed}`
}

type Params = Record<string, string | number | boolean | undefined | null>

function buildQuery(params?: Params): string {
  if (!params) return ''
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, String(value))
  }
  const s = search.toString()
  return s ? `?${s}` : ''
}

const TIMEOUT_MS = 8000

async function request<T>(
  path: string,
  init: RequestInit,
  signal?: AbortSignal,
): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  const onAbort = () => controller.abort()
  signal?.addEventListener('abort', onAbort)

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new NetworkError()
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }

  const text = await response.text().catch(() => '')
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text) as unknown
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    const err = data as { error?: { code?: string; message?: string } } | null
    throw new ApiError(
      response.status,
      err?.error?.code ?? 'REQUEST_ERROR',
      err?.error?.message ?? `Pedido falhou (${response.status}).`,
    )
  }

  // Um proxy sem backend pode devolver HTML com 200; trata como API indisponível.
  if (data === null) throw new NetworkError('Resposta inválida da API.')
  return data as T
}

export function apiGet<T>(
  path: string,
  params?: Params,
  signal?: AbortSignal,
): Promise<T> {
  return request<T>(
    `${path}${buildQuery(params)}`,
    { method: 'GET', headers: { Accept: 'application/json' }, credentials: 'omit' },
    signal,
  )
}

export async function apiPost(
  path: string,
  json: unknown,
  headers?: Record<string, string>,
): Promise<void> {
  await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(json),
    credentials: 'omit',
    keepalive: true,
  })
}

export function apiJson<T>(path: string, method: 'POST' | 'PUT', json: unknown): Promise<T> {
  return request<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(json),
    credentials: 'omit',
  })
}
