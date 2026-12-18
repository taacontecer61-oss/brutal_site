import { Helmet } from 'react-helmet-async'
import { siteConfig } from '@/data/site'
import { safeHref, serializeJsonLd } from '@/lib/safeUrl'

interface SeoProps {
  title: string
  description: string
  path?: string
  image?: string
  imageAlt?: string
  type?: 'website' | 'article'
  publishedTime?: string
  modifiedTime?: string
  noindex?: boolean
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}

export function Seo({
  title,
  description,
  path = '/',
  image,
  imageAlt,
  type = 'website',
  publishedTime,
  modifiedTime,
  noindex = false,
  jsonLd,
}: SeoProps) {
  const url = `${siteConfig.baseUrl}${path}`
  const safeImage = safeHref(image)
  const ogImage = safeImage
    ? safeImage.startsWith('/')
      ? `${siteConfig.baseUrl}${safeImage}`
      : safeImage
    : `${siteConfig.baseUrl}/og-default.svg`
  const fullTitle = title.includes('Kwanza News')
    ? title
    : `${title} | Kwanza News`

  const graph = Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : []

  return (
    <Helmet>
      <html lang="pt-AO" />
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex,follow" />}

      <meta property="og:site_name" content={siteConfig.name} />
      <meta property="og:locale" content="pt_AO" />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={ogImage} />
      {imageAlt && <meta property="og:image:alt" content={imageAlt} />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {modifiedTime && (
        <meta property="article:modified_time" content={modifiedTime} />
      )}

      {graph.map((node, i) => (
        <script key={i} type="application/ld+json">
          {serializeJsonLd(node)}
        </script>
      ))}
    </Helmet>
  )
}
