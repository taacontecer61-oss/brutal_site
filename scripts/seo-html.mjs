const SITE = (process.env.SITE_URL || 'https://kwanzanews.com').replace(/\/$/, '')

function apiOrigin(override) {
  return (override || process.env.SEO_API_URL || 'https://api.kwanzanews.com').replace(/\/$/, '')
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

async function getJson(path, api) {
  const response = await fetch(`${apiOrigin(api)}${path}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(4000),
  })
  if (!response.ok) return null
  return response.json()
}

function absolute(url) {
  if (!url) return `${SITE}/og-default.svg`
  if (/^https?:\/\//i.test(url)) return url
  return `${SITE}${url.startsWith('/') ? url : `/${url}`}`
}

export async function seoForPath(pathname, api) {
  const path = (pathname || '/').split('?')[0].replace(/\/+$/, '') || '/'
  if (path === '/') {
    return {
      title: 'Kwanza News — Notícias nacionais e internacionais',
      description:
        'Portal de notícias nacionais e internacionais: Angola e o mundo em política, economia, sociedade, desporto, cultura e tecnologia.',
      path: '/',
      image: `${SITE}/og-default.svg`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'NewsMediaOrganization',
        name: 'Kwanza News',
        url: SITE,
        inLanguage: 'pt-AO',
      },
    }
  }

  const articleMatch = path.match(/^\/([^/]+)$/)
  if (articleMatch) {
    const slug = decodeURIComponent(articleMatch[1])
    const article = await getJson(`/api/public/articles/${encodeURIComponent(slug)}`, api)
    if (article?.title) {
      const image = absolute(article.coverHeroUrl || article.coverUrl)
      return {
        title: `${article.seoTitle || article.title} | Kwanza News`,
        description: article.seoDescription || article.summary || article.title,
        path: `/${article.slug}`,
        image,
        type: 'article',
        published: article.publishedAt,
        modified: article.updatedAt,
        bodyTitle: article.title,
        bodyHtml: article.summary
          ? `<p>${escapeHtml(article.summary)}</p>${article.contentHtml || ''}`
          : article.contentHtml || '',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: article.title,
          description: article.seoDescription || article.summary,
          image: [image],
          datePublished: article.publishedAt,
          dateModified: article.updatedAt || article.publishedAt,
          inLanguage: 'pt-AO',
          author: { '@type': 'Person', name: article.authorName || 'Redacção' },
          publisher: {
            '@type': 'NewsMediaOrganization',
            name: 'Kwanza News',
            url: SITE,
          },
          mainEntityOfPage: `${SITE}/${article.slug}`,
        },
      }
    }
  }
  return null
}

export function injectSeo(html, seo) {
  if (!seo) return html
  const canonical = `${SITE}${seo.path}`
  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:type" content="${seo.type || 'website'}" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(seo.image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(seo.image)}" />`,
    seo.published ? `<meta property="article:published_time" content="${escapeHtml(seo.published)}" />` : '',
    `<script type="application/ld+json">${JSON.stringify(seo.jsonLd)}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ')

  let next = html.replace(/<title>[\s\S]*?<\/title>/, tags)
  if (seo.bodyHtml) {
    const block = `<div id="conteudo-indexavel"><article><h1>${escapeHtml(seo.bodyTitle || seo.title)}</h1>${seo.bodyHtml}</article></div>`
    next = next.replace('<div id="root">', `${block}\n    <div id="root">`)
  }
  return next
}
