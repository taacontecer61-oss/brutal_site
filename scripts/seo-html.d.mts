export function seoForPath(pathname: string, api?: string): Promise<{
  title: string
  description: string
  path: string
  image: string
  type?: string
  published?: string
  modified?: string
  bodyTitle?: string
  bodyHtml?: string
  jsonLd: unknown
} | null>

export function injectSeo(
  html: string,
  seo: {
    title: string
    description: string
    path: string
    image: string
    type?: string
    published?: string
    bodyTitle?: string
    bodyHtml?: string
    jsonLd: unknown
  } | null,
): string
