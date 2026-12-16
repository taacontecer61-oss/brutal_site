import { categoryMap } from '@/data/categories'
import { articleDeck } from '@/lib/articleDeck'
import { mediaUrl } from '@/lib/api'
import type {
  ArticleGalleryItem,
  CategorySlug,
  GalleryPhoto,
  LiveCoverageDelta,
  LiveCoverageDetail,
  LiveCoverageStatus,
  LiveCoverageSummary,
  LiveCoverageUpdate,
  NewsArticle,
  Paged,
  PhotoGallery,
  VideoItem,
} from '@/types'

/**
 * Formas das respostas de /api/public/* (ver server/src/services/public-content.ts)
 * e mapeadores para os tipos do frontend (src/types).
 */

export const PLACEHOLDER_IMAGE = '/og-default.svg'

function image(url: string | null | undefined): string {
  return mediaUrl(url) ?? PLACEHOLDER_IMAGE
}

/**
 * A API pode devolver categorias fora do conjunto fixo do frontend.
 * Regista-as em categoryMap para que `categoryMap[slug].name` nunca falhe.
 */
function category(slug: string, name: string, description = ''): CategorySlug {
  const key = slug as CategorySlug
  const existing = categoryMap[key]
  if (!existing) {
    categoryMap[key] = { slug: key, name, description }
  } else {
    existing.name = name || existing.name
    if (description) existing.description = description
  }
  return key
}

export interface ApiCategory {
  id?: string
  slug: string
  name: string
  description?: string | null
  articleCount?: number
  sortOrder?: number
}

/** Regista e devolve a categoria no formato do frontend. */
export function mapCategory(item: ApiCategory): import('@/types').Category {
  const slug = category(item.slug, item.name, item.description ?? '')
  return {
    slug,
    name: item.name,
    description: item.description ?? '',
    articleCount: item.articleCount,
  }
}

/* ---------- Paginação ---------- */

export interface ApiPaged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export function mapPaged<A, B>(data: ApiPaged<A>, map: (item: A) => B): Paged<B> {
  return {
    items: data.items.map(map),
    total: data.total,
    page: data.page,
    pageSize: data.pageSize,
    totalPages: data.totalPages,
  }
}

/* ---------- Artigos ---------- */

export interface ApiArticleCard {
  id: string
  slug: string
  title: string
  subtitle: string | null
  summary: string
  publishedAt: string | null
  readingTimeMinutes: number
  featured: boolean
  highlight: boolean
  coverAlt: string | null
  coverUrl: string | null
  coverThumbUrl: string | null
  coverCardUrl?: string | null
  coverHeroUrl?: string | null
  categorySlug: string
  categoryName: string
  authorSlug: string
  authorName: string
  authorRole: string
  views?: number
}

export interface ApiArticleDetail extends ApiArticleCard {
  contentHtml: string
  coverCaption: string | null
  seoTitle: string | null
  seoDescription: string | null
  noindex: boolean
  credits: string | null
  sources?: string | null
  location?: string | null
  gallery?: Array<{
    id: string
    url: string
    thumbUrl: string
    alt: string | null
    caption: string | null
    credit: string | null
  }>
  updatedAt: string | null
  authorBio: string | null
  tags: Array<{ name: string; slug: string }>
  related: ApiArticleCard[]
}

export function mapArticleCard(card: ApiArticleCard): NewsArticle {
  const cover = image(card.coverUrl)
  return {
    id: card.id,
    slug: card.slug,
    title: card.title,
    subtitle: card.subtitle ?? undefined,
    summary: card.summary,
    category: category(card.categorySlug, card.categoryName),
    authorId: card.authorSlug,
    authorName: card.authorName,
    authorRole: card.authorRole,
    publishedAt: card.publishedAt ?? new Date().toISOString(),
    readingTimeMinutes: card.readingTimeMinutes,
    image: cover,
    imageThumb: image(card.coverThumbUrl) ?? cover,
    imageCard: card.coverCardUrl ? image(card.coverCardUrl) : undefined,
    imageHero: card.coverHeroUrl ? image(card.coverHeroUrl) : undefined,
    imageAlt: card.coverAlt ?? card.title,
    content: '',
    featured: card.featured,
    highlight: card.highlight,
    views: card.views != null ? Number(card.views) : undefined,
    seo: {
      title: card.title,
      description: articleDeck({
        title: card.title,
        summary: card.summary,
        subtitle: card.subtitle,
      }) || card.title,
    },
  }
}

/** O campo sources é texto livre: uma fonte por linha (ou separadas por ;). */
export function splitSources(raw: string | null | undefined): string[] {
  if (!raw) return []
  return raw
    .split(/\r?\n|;/)
    .map((line) => line.trim())
    .filter(Boolean)
}

export function mapArticleDetail(detail: ApiArticleDetail): NewsArticle {
  const base = mapArticleCard(detail)
  const gallery: ArticleGalleryItem[] = (detail.gallery ?? []).map((item) => ({
    id: item.id,
    url: image(item.url),
    thumbUrl: image(item.thumbUrl),
    alt: item.alt || detail.title,
    caption: item.caption ?? undefined,
    credit: item.credit ?? undefined,
  }))
  return {
    ...base,
    credits: detail.credits?.trim() || undefined,
    sources: splitSources(detail.sources),
    location: detail.location?.trim() || undefined,
    gallery,
    updatedAt: detail.updatedAt ?? undefined,
    imageCaption: detail.coverCaption ?? undefined,
    content: detail.contentHtml,
    tags: detail.tags.map((tag) => tag.name),
    related: detail.related.map(mapArticleCard),
    seo: {
      title: detail.seoTitle || detail.title,
      description:
        detail.seoDescription &&
        detail.seoDescription.trim().toLowerCase() !== 'pendente'
          ? detail.seoDescription
          : articleDeck({
              title: detail.title,
              summary: detail.summary,
              subtitle: detail.subtitle,
            }) || detail.title,
      ogImage: detail.coverUrl ? image(detail.coverUrl) : undefined,
      noindex: detail.noindex,
    },
  }
}

/* ---------- Mais lidas ---------- */

export interface ApiTrending {
  articles: ApiArticleCard[]
}

/* ---------- Vídeos e galerias ---------- */

export interface ApiVideo {
  id: string
  slug: string
  title: string
  description: string
  duration: string
  thumbnailUrl: string
  sourceUrl: string | null
  publishedAt: string | null
  categorySlug: string
  categoryName: string
}

export function mapVideo(video: ApiVideo): VideoItem {
  return {
    id: video.id,
    slug: video.slug,
    title: video.title,
    description: video.description,
    category: category(video.categorySlug, video.categoryName),
    duration: video.duration,
    publishedAt: video.publishedAt ?? new Date().toISOString(),
    thumbnail: image(video.thumbnailUrl),
    sourceUrl: mediaUrl(video.sourceUrl) ?? undefined,
  }
}

export interface ApiGalleryCard {
  id: string
  slug: string
  title: string
  description: string
  coverUrl: string
  publishedAt: string | null
}

export interface ApiGalleryDetail extends ApiGalleryCard {
  photos: Array<{
    id: string
    src: string
    thumbSrc: string
    alt: string
    caption: string | null
  }>
}

export function mapGalleryCard(gallery: ApiGalleryCard): PhotoGallery {
  return {
    id: gallery.id,
    slug: gallery.slug,
    title: gallery.title,
    description: gallery.description,
    publishedAt: gallery.publishedAt ?? new Date().toISOString(),
    cover: image(gallery.coverUrl),
    photos: [],
  }
}

export function mapGalleryDetail(gallery: ApiGalleryDetail): PhotoGallery {
  const photos: GalleryPhoto[] = gallery.photos.map((photo) => ({
    id: photo.id,
    src: image(photo.src),
    thumbSrc: image(photo.thumbSrc || photo.src),
    alt: photo.alt || gallery.title,
    caption: photo.caption ?? undefined,
  }))
  return {
    ...mapGalleryCard(gallery),
    photos,
    photoCount: photos.length,
  }
}

/* ---------- Em directo ---------- */

export interface ApiLiveCard {
  id: string
  slug: string
  title: string
  summary: string
  status: LiveCoverageStatus
  featured: boolean
  coverUrl: string | null
  coverAlt: string | null
  streamProvider: string | null
  scheduledStartAt: string | null
  startedAt: string | null
  endedAt: string | null
  lastUpdateAt: string | null
  categorySlug: string
  categoryName: string
  authorName?: string
}

export interface ApiLiveUpdate {
  id: string
  title: string | null
  bodyHtml: string
  eventAt: string
  isImportant: boolean
  sourceUrl: string | null
  mediaUrl: string | null
  mediaCaption: string | null
  publishedAt: string | null
}

export interface ApiLiveDetail extends ApiLiveCard {
  descriptionHtml: string | null
  seoTitle: string | null
  seoDescription: string | null
  noindex: boolean
  streamEmbedUrl: string | null
  streamStatus: string | null
  authorSlug: string
  authorName: string
  updates: ApiLiveUpdate[]
  updatesTotal: number
  serverTime: string
}

export interface ApiLiveDelta {
  status: LiveCoverageStatus
  streamStatus: string | null
  lastUpdateAt: string | null
  updates: ApiLiveUpdate[]
  withdrawnIds: string[]
  serverTime: string
}

export function mapLiveCard(card: ApiLiveCard): LiveCoverageSummary {
  return {
    id: card.id,
    slug: card.slug,
    title: card.title,
    summary: card.summary,
    status: card.status,
    featured: card.featured,
    coverUrl: mediaUrl(card.coverUrl),
    coverAlt: card.coverAlt,
    streamProvider: card.streamProvider,
    scheduledStartAt: card.scheduledStartAt,
    startedAt: card.startedAt,
    endedAt: card.endedAt,
    lastUpdateAt: card.lastUpdateAt,
    category: category(card.categorySlug, card.categoryName),
    categoryName: card.categoryName,
    authorName: card.authorName,
  }
}

export function mapLiveUpdate(update: ApiLiveUpdate): LiveCoverageUpdate {
  return { ...update, mediaUrl: mediaUrl(update.mediaUrl) }
}

export function mapLiveDetail(detail: ApiLiveDetail): LiveCoverageDetail {
  return {
    ...mapLiveCard(detail),
    descriptionHtml: detail.descriptionHtml,
    seo: {
      title: detail.seoTitle || detail.title,
      description: detail.seoDescription || detail.summary,
      ogImage: detail.coverUrl ? image(detail.coverUrl) : undefined,
      noindex: detail.noindex,
    },
    streamEmbedUrl: detail.streamEmbedUrl,
    streamStatus: detail.streamStatus,
    authorName: detail.authorName,
    updates: detail.updates.map(mapLiveUpdate),
    updatesTotal: detail.updatesTotal,
    serverTime: detail.serverTime,
  }
}

export function mapLiveDelta(delta: ApiLiveDelta): LiveCoverageDelta {
  return { ...delta, updates: delta.updates.map(mapLiveUpdate) }
}
