import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { injectSeo, seoForPath } from './seo-html.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const shellPath = join(dist, 'index.html')
const api = process.env.SEO_API_URL || process.env.API_URL || 'https://api.kwanzanews.com'

const htaccessSrc = join(root, 'deploy', 'public.htaccess')
if (existsSync(htaccessSrc)) {
  copyFileSync(htaccessSrc, join(dist, '.htaccess'))
  console.log('Copiado deploy/public.htaccess → dist/.htaccess')
}

let shell
try {
  shell = readFileSync(shellPath, 'utf8')
} catch {
  console.warn('Prerender ignorado: dist/index.html ainda não existe.')
  process.exit(0)
}

let paths = ['/']
try {
  const response = await fetch(`${api}/api/public/sitemap-data`, { signal: AbortSignal.timeout(8000) })
  if (response.ok) {
    const data = await response.json()
    const safe = (slug) => typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    const list = (items, prefix = '') =>
      (Array.isArray(items) ? items : [])
        .filter((item) => safe(item?.slug))
        .map((item) => `${prefix}/${item.slug}`)
    paths = [
      '/',
      ...list(data.categories),
      ...list(data.articles),
      ...list(data.videos, '/videos'),
      ...list(data.galleries, '/galeria'),
    ]
  }
} catch (error) {
  console.warn(`Prerender sem sitemap-data: ${error.message}`)
}

let written = 0
for (const path of paths) {
  const seo = await seoForPath(path).catch(() => null)
  if (!seo) continue
  const html = injectSeo(shell, seo)
  if (path !== '/' && !path.split('/').filter(Boolean).every((part) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(part))) {
    continue
  }
  const directory = path === '/' ? dist : join(dist, path.replace(/^\//, ''))
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(directory, 'index.html'), html, 'utf8')
  written += 1
}
console.log(`Prerender: ${written} páginas com HTML indexável.`)
