import { ApiError, apiGet, isUnavailable } from '@/lib/api'
import { formatTime } from '@/lib/format'
import type {
  Category,
  CategorySlug,
  LiveCoverageDelta,
  LiveCoverageDetail,
  LiveCoverageSummary,
  LiveUpdate,
  NewsArticle,
  Paged,
  PhotoGallery,
  VideoItem,
} from '@/types'
import * as demo from './demoContent'
import {
  mapArticleCard,
  mapArticleDetail,
  mapCategory,
  mapGalleryCard,
  mapGalleryDetail,
  mapLiveCard,
  mapLiveDelta,
  mapLiveDetail,
  mapPaged,
  mapVideo,
  type ApiArticleCard,
  type ApiArticleDetail,
  type ApiCategory,
  type ApiGalleryCard,
  type ApiGalleryDetail,
  type ApiLiveCard,
  type ApiLiveDelta,
  type ApiLiveDetail,
  type ApiPaged,
  type ApiTrending,
  type ApiVideo,
} from './publicApi'

/**
 * Camada de acesso a conteúdos (assíncrona).
 *
 * Estratégia API-first:
 *  - Tenta sempre a API pública (/api/public/*).
 *  - API inacessível (erro de rede/timeout) ou 5xx  → dados locais de demonstração + aviso.
 *  - API responde 200 com lista vazia             → estado vazio (NÃO usa demo).
 *  - 404 em detalhes (artigo, cobertura, galeria) → «não encontrado» (undefined).
 */

/* ------------------------------------------------------------------ */
/* Modo de conteúdo (API vs demonstração) — consumido por useContentMode */
/* ------------------------------------------------------------------ */

export interface ContentMode {
  source: 'api' | 'demo'
  /** offline = API inacessível */
  reason?: 'offline'
}

let mode: ContentMode = { source: 'api' }
const listeners = new Set<() => void>()

function setMode(next: ContentMode) {
  if (next.source === mode.source && next.reason === mode.reason) return
  mode = next
  listeners.forEach((listener) => listener())
}

export function subscribeContentMode(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getContentMode(): ContentMode {
  return mode
}

/* ------------------------------------------------------------------ */
/* Pedidos com cache curta (partilha pedidos em voo e evita repetições) */
/* ------------------------------------------------------------------ */

const DEFAULT_TTL = 15_000
const cache = new Map<string, { at: number; promise: Promise<unknown> }>()

function cached<T>(key: string, ttl: number, factory: () => Promise<T>): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < ttl) return hit.promise as Promise<T>
  const promise = factory()
  cache.set(key, { at: Date.now(), promise })
  promise.catch(() => {
    if (cache.get(key)?.promise === promise) cache.delete(key)
  })
  return promise
}

function get<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
  ttl = DEFAULT_TTL,
) {
  const key = `${path}?${JSON.stringify(params ?? {})}`
  return cached<T>(key, ttl, () => apiGet<T>(path, params))
}

/** Lista/objecto: API primeiro; demonstração só se a API estiver inacessível ou em 5xx. */
async function load<T>(fromApi: () => Promise<T>, fromDemo: () => T): Promise<T> {
  try {
    const result = await fromApi()
    setMode({ source: 'api' })
    return result
  } catch (error) {
    if (isUnavailable(error)) {
      setMode({ source: 'demo', reason: 'offline' })
      return fromDemo()
    }
    throw error
  }
}

/** Detalhe por slug: 404/400 → undefined. Demonstração só se a API estiver inacessível. */
async function loadOne<T>(
  fromApi: () => Promise<T>,
  fromDemo: () => T | undefined,
): Promise<T | undefined> {
  try {
    const result = await fromApi()
    setMode({ source: 'api' })
    return result
  } catch (error) {
    if (isUnavailable(error)) {
      setMode({ source: 'demo', reason: 'offline' })
      return fromDemo()
    }
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      setMode({ source: 'api' })
      return undefined
    }
    throw error
  }
}

function toPaged<T>(items: T[], page: number, pageSize: number): Paged<T> {
  const result = demo.paginate(items, page, pageSize)
  return { ...result, pageSize }
}

/* ------------------------------------------------------------------ */
/* Artigos                                                            */
/* ------------------------------------------------------------------ */

interface ApiFeatured {
  featured: ApiArticleCard[]
  highlights: ApiArticleCard[]
  latest: ApiArticleCard[]
  categoryHighlights?: ApiArticleCard[]
}

interface HomeBundle {
  featured: NewsArticle[]
  /** Notícias secundárias (classificação editorial `highlight`). */
  secondary: NewsArticle[]
  latest: NewsArticle[]
  /** Artigo mais recente por categoria (grelha Destaques). */
  categoryHighlights: NewsArticle[]
}

function homeBundle(): Promise<HomeBundle> {
  return cached('home-bundle', DEFAULT_TTL, () =>
    load<HomeBundle>(
      async () => {
        const data = await apiGet<ApiFeatured>('/api/public/featured', { limit: 12 })
        const categoryHighlights = (data.categoryHighlights ?? []).map(mapArticleCard)
        return {
          featured: data.featured.map(mapArticleCard),
          secondary: data.highlights.map(mapArticleCard),
          latest: data.latest.map(mapArticleCard),
          categoryHighlights,
        }
      },
      () => {
        const latest = demo.getAllArticles().slice(0, 12)
        const byCategory = new Map<string, (typeof latest)[number]>()
        for (const article of latest) {
          if (!byCategory.has(article.category)) byCategory.set(article.category, article)
        }
        return {
          featured: demo.getFeaturedArticles(8),
          secondary: demo.getHighlightArticles(3),
          latest,
          categoryHighlights: [...byCategory.values()].slice(0, 4),
        }
      },
    ),
  )
}

export async function getFeaturedArticles(limit = 8): Promise<NewsArticle[]> {
  const { featured } = await homeBundle()
  return featured.slice(0, limit)
}

/** Grelha «Destaques»: até 4 artigos, no máximo um por categoria (o mais recente). */
export async function getHighlightArticles(limit = 4): Promise<NewsArticle[]> {
  const max = Math.min(Math.max(limit, 1), 4)
  const { categoryHighlights, latest } = await homeBundle()
  if (categoryHighlights.length) return categoryHighlights.slice(0, max)
  // Fallback defensivo: deduplicar por categoria a partir dos latest.
  const seen = new Set<string>()
  const unique: NewsArticle[] = []
  for (const article of latest) {
    if (seen.has(article.category)) continue
    seen.add(article.category)
    unique.push(article)
    if (unique.length >= max) break
  }
  return unique
}

export async function getSecondaryHomeArticles(limit = 3): Promise<NewsArticle[]> {
  const { secondary } = await homeBundle()
  return secondary.slice(0, limit)
}

export function getArticlesByCategory(
  category: CategorySlug,
  page = 1,
  pageSize = 9,
): Promise<Paged<NewsArticle>> {
  return load(
    async () =>
      mapPaged(
        await get<ApiPaged<ApiArticleCard>>('/api/public/articles', {
          category,
          page,
          pageSize,
        }),
        mapArticleCard,
      ),
    () => toPaged(demo.getArticlesByCategory(category), page, pageSize),
  )
}

export function getArticleBySlug(slug: string): Promise<NewsArticle | undefined> {
  return loadOne(
    async () =>
      mapArticleDetail(
        await get<ApiArticleDetail>(`/api/public/articles/${encodeURIComponent(slug)}`),
      ),
    () => demo.getArticleBySlug(slug),
  )
}

export async function getRelatedArticles(
  article: NewsArticle,
  limit = 4,
): Promise<NewsArticle[]> {
  if (article.related) return article.related.slice(0, limit)
  if (article.isDemo) return demo.getRelatedArticles(article, limit)
  return []
}

/** Anterior/seguinte: calculados sobre as 50 notícias mais recentes (a API não tem endpoint dedicado). */
export async function getAdjacentArticles(
  article: NewsArticle,
): Promise<{ prev?: NewsArticle; next?: NewsArticle }> {
  if (article.isDemo) return demo.getAdjacentArticles(article.slug)
  try {
    const data = await get<ApiPaged<ApiArticleCard>>('/api/public/articles', {
      page: 1,
      pageSize: 50,
    })
    const all = data.items.map(mapArticleCard)
    const index = all.findIndex((a) => a.slug === article.slug)
    if (index < 0) return {}
    return { prev: all[index + 1], next: all[index - 1] }
  } catch {
    return {}
  }
}

export function searchArticles(
  query: string,
  page = 1,
  pageSize = 8,
): Promise<Paged<NewsArticle>> {
  const q = query.trim()
  // A API exige pelo menos 2 caracteres.
  if (q.length < 2) {
    return Promise.resolve({ items: [], total: 0, page: 1, pageSize, totalPages: 1 })
  }
  return load(
    async () =>
      mapPaged(
        await get<ApiPaged<ApiArticleCard>>('/api/public/search', { q, page, pageSize }),
        mapArticleCard,
      ),
    () => toPaged(demo.searchArticles(q), page, pageSize),
  )
}

const MAX_ARCHIVE_PAGES = 20

/** Todos os artigos (para o arquivo): percorre páginas de 50 até ao limite de 1000. */
export function getAllArticles(): Promise<NewsArticle[]> {
  return cached('all-articles', 60_000, () =>
    load(
      async () => {
        const items: NewsArticle[] = []
        let page = 1
        let totalPages = 1
        do {
          const data = await apiGet<ApiPaged<ApiArticleCard>>('/api/public/articles', {
            page,
            pageSize: 50,
          })
          items.push(...data.items.map(mapArticleCard))
          totalPages = data.totalPages
          page += 1
        } while (page <= totalPages && page <= MAX_ARCHIVE_PAGES)
        return items
      },
      () => demo.getAllArticles(),
    ),
  )
}

export async function getArchiveYears(): Promise<number[]> {
  return load(
    async () => {
      const data = await get<{ years: number[] }>('/api/public/archive/years')
      return data.years
    },
    () => demo.getArchiveYears(),
  )
}

export async function getArchivePage(
  year: number,
  month?: number,
  day?: number,
  page = 1,
): Promise<Paged<NewsArticle>> {
  return load(
    async () =>
      mapPaged(
        await get<ApiPaged<ApiArticleCard>>('/api/public/articles', {
          year,
          month,
          day,
          page,
          pageSize: 12,
        }),
        mapArticleCard,
      ),
    () => toPaged(demo.getArticlesByDate(year, month, day), page, 12),
  )
}

/**
 * Artigos mais vistos (métricas reais de `page_view_daily` via /api/public/trending).
 * Janela por omissão: 30 dias. Se ainda não houver visualizações suficientes,
 * completa com os publicados mais recentes (dados reais, sem inventar métricas).
 */
export function getMostRead(limit = 6, days = 30): Promise<NewsArticle[]> {
  const safeLimit = Math.min(Math.max(limit, 1), 20)
  return load(
    async () => {
      const data = await get<ApiTrending>('/api/public/trending', {
        limit: safeLimit,
        days,
      })
      const ranked = data.articles.slice(0, safeLimit).map(mapArticleCard)
      if (ranked.length >= safeLimit) return ranked

      const latest = await get<ApiPaged<ApiArticleCard>>('/api/public/articles', {
        page: 1,
        pageSize: safeLimit,
      })
      const seen = new Set(ranked.map((a) => a.slug))
      for (const card of latest.items) {
        if (ranked.length >= safeLimit) break
        if (seen.has(card.slug)) continue
        seen.add(card.slug)
        ranked.push(mapArticleCard(card))
      }
      return ranked
    },
    () => demo.getMostRead(safeLimit),
  )
}

/* ------------------------------------------------------------------ */
/* Vídeos                                                             */
/* ------------------------------------------------------------------ */

/** Até 50 vídeos mais recentes (a API não expõe detalhe por slug). */
export function getAllVideos(): Promise<VideoItem[]> {
  return load(
    async () =>
      (
        await get<ApiPaged<ApiVideo>>('/api/public/videos', { page: 1, pageSize: 50 })
      ).items.map(mapVideo),
    () => demo.getAllVideos(),
  )
}

export async function getVideoBySlug(slug: string): Promise<VideoItem | undefined> {
  const all = await getAllVideos()
  return all.find((v) => v.slug === slug)
}

export async function getHomeVideo(): Promise<VideoItem | undefined> {
  return (await getAllVideos())[0]
}

/* ------------------------------------------------------------------ */
/* Galerias                                                           */
/* ------------------------------------------------------------------ */

/** Listagem: a API não devolve as fotografias nem o respectivo total. */
export function getAllGalleries(): Promise<PhotoGallery[]> {
  return load(
    async () =>
      (
        await get<ApiPaged<ApiGalleryCard>>('/api/public/galleries', { page: 1, pageSize: 50 })
      ).items.map(mapGalleryCard),
    () =>
      demo.getAllGalleries().map((g) => ({ ...g, photoCount: g.photos.length })),
  )
}

export function getGalleryBySlug(slug: string): Promise<PhotoGallery | undefined> {
  return loadOne(
    async () =>
      mapGalleryDetail(
        await get<ApiGalleryDetail>(`/api/public/galleries/${encodeURIComponent(slug)}`),
      ),
    () => demo.getGalleryBySlug(slug),
  )
}

/** Galeria mais recente, já com fotografias (para a página inicial). */
export async function getHomeGallery(): Promise<PhotoGallery | undefined> {
  const first = (await getAllGalleries())[0]
  if (!first) return undefined
  if (first.photos.length) return first
  return (await getGalleryBySlug(first.slug)) ?? undefined
}

/* ------------------------------------------------------------------ */
/* Em directo                                                         */
/* ------------------------------------------------------------------ */

const LIVE_TTL = 5_000

/** Coberturas em directo / agendadas / encerradas recentemente. Em modo demo devolve []. */
export function getLiveCoverages(): Promise<LiveCoverageSummary[]> {
  return load<LiveCoverageSummary[]>(
    async () =>
      (
        await get<{ items: ApiLiveCard[] }>(
          '/api/public/live',
          { limit: 30, scheduled: true },
          LIVE_TTL,
        )
      ).items.map(mapLiveCard),
    () => [],
  )
}

/** Entradas «Notícias em tempo real» (barra lateral): coberturas activas; demo em fallback. */
export function getLiveUpdates(): Promise<LiveUpdate[]> {
  return load<LiveUpdate[]>(
    async () => {
      const coverages = await getLiveCoverages()
      return coverages
        .filter((c) => c.status !== 'scheduled')
        .map((c) => {
          const at = c.lastUpdateAt ?? c.startedAt ?? c.endedAt ?? new Date().toISOString()
          return {
            id: c.id,
            time: formatTime(at),
            title: c.title,
            publishedAt: at,
            href: `/em-direto/${c.slug}`,
          }
        })
    },
    () => demo.getLiveUpdates(),
  )
}

export function getLiveCoverage(slug: string): Promise<LiveCoverageDetail | undefined> {
  return loadOne(
    async () =>
      mapLiveDetail(
        await apiGet<ApiLiveDetail>(`/api/public/live/${encodeURIComponent(slug)}`, {
          limit: 100,
        }),
      ),
    () => undefined,
  )
}

/** Sondagem incremental (sem cache, sem fallback): lança erro se a API falhar. */
export async function getLiveCoverageUpdates(
  slug: string,
  since: string,
): Promise<LiveCoverageDelta> {
  return mapLiveDelta(
    await apiGet<ApiLiveDelta>(`/api/public/live/${encodeURIComponent(slug)}/updates`, {
      since,
    }),
  )
}

/* ------------------------------------------------------------------ */
/* Utilitários síncronos (dados estáticos locais)                      */
/* ------------------------------------------------------------------ */

export const paginate = demo.paginate
export const getAuthor = demo.getAuthor
export const getCategory = demo.getCategory

/** Categorias activas: API pública (inclui as criadas no admin) ou demonstração. */
export function getAllCategories(): Promise<Category[]> {
  return load(
    async () => {
      const data = await get<{ items: ApiCategory[] }>('/api/public/categories')
      return data.items.map(mapCategory)
    },
    () => demo.getAllCategories().map((item) => ({ ...item })),
  )
}

/** Autor de um artigo: usa o nome devolvido pela API ou o autor local de demonstração. */
export function getArticleAuthor(article: NewsArticle): {
  id: string
  name: string
  role: string
} {
  if (article.authorName) {
    return {
      id: article.authorId,
      name: article.authorName,
      role: article.authorRole ?? '',
    }
  }
  if (article.isDemo) return demo.getAuthor(article.authorId)
  return { id: article.authorId, name: 'Redacção', role: '' }
}
