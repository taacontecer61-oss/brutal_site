import { articles as rawArticles } from '@/data/articles'
import { authors, authorMap } from '@/data/authors'
import { categories, categoryMap } from '@/data/categories'
import { galleries } from '@/data/galleries'
import { liveUpdates } from '@/data/live'
import { videos } from '@/data/videos'
import type {
  CategorySlug,
  NewsArticle,
  PhotoGallery,
  VideoItem,
} from '@/types'

/**
 * Dados locais de demonstração (síncronos).
 * Usados apenas como fallback por src/services/content.ts quando a API pública
 * está inacessível (rede/5xx) ou ainda não tem artigos publicados.
 */

const articles: NewsArticle[] = rawArticles.map((a) => ({ ...a, isDemo: true }))

export function getAllArticles(): NewsArticle[] {
  return [...articles].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  )
}

export function getArticleBySlug(slug: string): NewsArticle | undefined {
  return articles.find((a) => a.slug === slug)
}

export function getArticlesByCategory(category: CategorySlug): NewsArticle[] {
  return getAllArticles().filter((a) => a.category === category)
}

export function getFeaturedArticles(limit = 4): NewsArticle[] {
  const featured = getAllArticles().filter((a) => a.featured)
  return (featured.length ? featured : getAllArticles()).slice(0, limit)
}

export function getHighlightArticles(limit = 4): NewsArticle[] {
  const highlights = getAllArticles().filter((a) => a.highlight)
  return (highlights.length ? highlights : getAllArticles()).slice(0, limit)
}

export function getSecondaryHomeArticles(limit = 3): NewsArticle[] {
  const featuredSlugs = new Set(getFeaturedArticles().map((a) => a.slug))
  return getAllArticles()
    .filter((a) => !featuredSlugs.has(a.slug))
    .slice(0, limit)
}

export function getRelatedArticles(
  article: NewsArticle,
  limit = 4,
): NewsArticle[] {
  return getAllArticles()
    .filter(
      (a) => a.slug !== article.slug && a.category === article.category,
    )
    .slice(0, limit)
}

export function getAdjacentArticles(slug: string): {
  prev?: NewsArticle
  next?: NewsArticle
} {
  const all = getAllArticles()
  const index = all.findIndex((a) => a.slug === slug)
  if (index < 0) return {}
  return {
    prev: all[index + 1],
    next: all[index - 1],
  }
}

export function searchArticles(query: string): NewsArticle[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return getAllArticles().filter((a) => {
    const haystack = [
      a.title,
      a.summary,
      a.subtitle ?? '',
      a.tags?.join(' ') ?? '',
      categoryMap[a.category].name,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
}

export function getArticlesByDate(year: number, month?: number, day?: number) {
  return getAllArticles().filter((a) => {
    const d = new Date(a.publishedAt)
    if (d.getFullYear() !== year) return false
    if (month != null && d.getMonth() + 1 !== month) return false
    if (day != null && d.getDate() !== day) return false
    return true
  })
}

export function getArchiveYears(): number[] {
  const years = new Set(
    getAllArticles().map((a) => new Date(a.publishedAt).getFullYear()),
  )
  return [...years].sort((a, b) => b - a)
}

export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number,
): { items: T[]; total: number; page: number; totalPages: number } {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    total,
    page: safePage,
    totalPages,
  }
}

export function getAuthor(id: string) {
  return authorMap[id] ?? authors[0]
}

export function getCategory(slug: CategorySlug) {
  return categoryMap[slug]
}

export function getAllCategories() {
  return categories
}

export function getAllVideos(): VideoItem[] {
  return [...videos].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  )
}

export function getVideoBySlug(slug: string): VideoItem | undefined {
  return videos.find((v) => v.slug === slug)
}

export function getAllGalleries(): PhotoGallery[] {
  return [...galleries].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  )
}

export function getGalleryBySlug(slug: string): PhotoGallery | undefined {
  return galleries.find((g) => g.slug === slug)
}

export function getLiveUpdates() {
  return liveUpdates
}

export function getMostRead(limit = 6): NewsArticle[] {
  // Sem métricas reais: ordenação editorial de demonstração (destaques + recentes)
  const highlights = getHighlightArticles(limit)
  if (highlights.length >= limit) return highlights
  return getAllArticles().slice(0, limit)
}
