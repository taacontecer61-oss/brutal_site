/**
 * Gera public/sitemap.xml.
 *
 * - Com `API_URL` (ou `VITE_API_URL`) definido: obtém os URLs de
 *   `${API_URL}/api/public/sitemap-data` (artigos, categorias,
 *   directos, vídeos e galerias publicados).
 * - Sem a API local, ficam só as rotas fixas do portal. Não são escritos slugs de demonstração.
 *
 * `SITE_URL` (opcional) substitui o domínio base.
 *
 * Exemplo: API_URL=https://api.kwanzanews.ao npm run sitemap
 */
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const baseUrl = (process.env.SITE_URL || 'https://kwanzanews.com').replace(/\/$/, '')
const apiUrl = (
  process.env.API_URL ||
  process.env.VITE_API_URL ||
  'https://api.kwanzanews.com'
).trim().replace(/\/$/, '')

const staticPaths = [
  '/',
  '/politica',
  '/economia',
  '/sociedade',
  '/internacional',
  '/desporto',
  '/cultura',
  '/entretenimento',
  '/tecnologia',
  '/videos',
  '/galeria',
  '/em-direto',
  '/arquivo',
  '/sobre-nos',
  '/contactos',
  '/opiniao',
  '/publicidade',
  '/termos-e-condicoes',
  '/politica-de-privacidade',
  '/politica-de-cookies',
]

/* O sitemap público de produção sai da API. Sem API, ficam só as rotas fixas do portal. */

function localEntries() {
  return staticPaths.map((path) => ({ path }))
}

/* ---- API ---- */

function isoDate(value) {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10)
}

async function apiEntries() {
  const response = await fetch(`${apiUrl}/api/public/sitemap-data`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const data = await response.json()

  const list = (items) => (Array.isArray(items) ? items : [])
  const entries = staticPaths.map((path) => ({ path }))

  for (const item of list(data.categories)) {
    // As categorias fixas já estão em staticPaths; só acrescenta as restantes.
    const path = `/${item.slug}`
    if (!entries.some((e) => e.path === path)) {
      entries.push({ path, lastmod: isoDate(item.updatedAt) })
    }
  }
  for (const item of list(data.articles)) {
    entries.push({ path: `/${item.slug}`, lastmod: isoDate(item.updatedAt ?? item.publishedAt) })
  }
  for (const item of list(data.live)) {
    entries.push({ path: `/em-direto/${item.slug}`, lastmod: isoDate(item.updatedAt) })
  }
  for (const item of list(data.videos)) {
    entries.push({ path: `/videos/${item.slug}`, lastmod: isoDate(item.updatedAt) })
  }
  for (const item of list(data.galleries)) {
    entries.push({ path: `/galeria/${item.slug}`, lastmod: isoDate(item.updatedAt) })
  }
  return entries
}

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

let entries
let origin = 'lista local'
if (apiUrl) {
  try {
    entries = await apiEntries()
    origin = `API ${apiUrl}`
  } catch (error) {
    if (process.env.SITEMAP_STRICT === '1') {
      console.error(`Falha ao obter ${apiUrl}/api/public/sitemap-data: ${error.message}`)
      process.exit(1)
    }
    console.warn(
      `Aviso: não foi possível obter sitemap-data (${error.message}). A usar a lista local.`,
    )
  }
}
entries ??= localEntries()

const today = new Date().toISOString().slice(0, 10)

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Sitemap gerado por scripts/generate-sitemap.mjs (${origin}). -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(`${baseUrl}${entry.path}`)}</loc>
    <lastmod>${entry.lastmod ?? today}</lastmod>
  </url>`,
  )
  .join('\n')}
</urlset>
`

const out = join(__dirname, '..', 'public', 'sitemap.xml')
writeFileSync(out, xml, 'utf8')
console.log(`Sitemap escrito em ${out} (${entries.length} URLs, origem: ${origin})`)
