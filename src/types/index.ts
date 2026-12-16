/** Slug de categoria (fixas do portal ou criadas no painel de administração). */
export type CategorySlug = string

export interface Category {
  slug: CategorySlug
  name: string
  description: string
  /** Total de artigos publicados (quando a API o fornece). */
  articleCount?: number
}

export interface Author {
  id: string
  name: string
  role: string
  bio?: string
}

/** Fotografia da galeria associada a um artigo */
export interface ArticleGalleryItem {
  id: string
  url: string
  thumbUrl: string
  alt: string
  caption?: string
  credit?: string
}

export interface SeoMeta {
  title: string
  description: string
  ogImage?: string
  keywords?: string[]
  noindex?: boolean
}

export interface NewsArticle {
  /** UUID da API (ausente em conteúdo de demonstração) */
  id?: string
  slug: string
  title: string
  subtitle?: string
  summary: string
  category: CategorySlug
  authorId: string
  /** Preenchidos quando o artigo vem da API pública */
  authorName?: string
  authorRole?: string
  /** Créditos fotográficos / editoriais (API) */
  credits?: string
  /** Fontes consultadas, uma por entrada (API) */
  sources?: string[]
  /** Local da notícia, ex.: Luanda (API) */
  location?: string
  /** Fotografias adicionais do artigo (API) */
  gallery?: ArticleGalleryItem[]
  publishedAt: string
  updatedAt?: string
  readingTimeMinutes: number
  image: string
  /** Miniatura (thumb) quando a API a fornece; caso contrário usar `image`. */
  imageThumb?: string
  /** Variante intermédia (~960px) para listas e destaques. */
  imageCard?: string
  /** Variante larga (~1600px) para o hero do artigo. */
  imageHero?: string
  imageAlt: string
  imageCaption?: string
  content: string
  featured?: boolean
  highlight?: boolean
  tags?: string[]
  /** Visualizações agregadas (secção Em Alta). */
  views?: number
  seo: SeoMeta
  /** Artigos relacionados devolvidos pela API no detalhe */
  related?: NewsArticle[]
  /** true quando o artigo vem dos dados locais de demonstração */
  isDemo?: boolean
}

export interface LiveUpdate {
  id: string
  time: string
  title: string
  publishedAt: string
  articleSlug?: string
  /** Destino interno alternativo (ex.: /em-direto/:slug) */
  href?: string
  isDemo?: boolean
}

export type LiveCoverageStatus = 'scheduled' | 'live' | 'paused' | 'ended'

export interface LiveCoverageSummary {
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
  category: CategorySlug
  categoryName: string
  authorName?: string
}

export interface LiveCoverageUpdate {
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

export interface LiveCoverageDetail extends LiveCoverageSummary {
  descriptionHtml: string | null
  seo: SeoMeta
  streamEmbedUrl: string | null
  streamStatus: string | null
  authorName: string
  updates: LiveCoverageUpdate[]
  updatesTotal: number
  serverTime: string
}

export interface LiveCoverageDelta {
  status: LiveCoverageStatus
  streamStatus: string | null
  lastUpdateAt: string | null
  updates: LiveCoverageUpdate[]
  withdrawnIds: string[]
  serverTime: string
}

export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface VideoItem {
  id?: string
  slug: string
  title: string
  description: string
  category: CategorySlug
  duration: string
  publishedAt: string
  thumbnail: string
  /** Fonte local ou URL válida; omitir se indisponível */
  sourceUrl?: string
}

export interface GalleryPhoto {
  id: string
  src: string
  thumbSrc?: string
  alt: string
  caption?: string
}

export interface PhotoGallery {
  id?: string
  slug: string
  title: string
  description: string
  publishedAt: string
  cover: string
  photos: GalleryPhoto[]
  /** Total conhecido quando a listagem não inclui as fotografias */
  photoCount?: number
}

export interface SiteConfig {
  name: string
  tagline: string
  baseUrl: string
  locale: string
  social: {
    facebook?: string
    x?: string
    instagram?: string
    youtube?: string
    linkedin?: string
  }
}
