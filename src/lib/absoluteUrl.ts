import { siteConfig } from '@/data/site'
import { safeHref } from '@/lib/safeUrl'

export function absoluteUrl(path: string) {
  const safe = safeHref(path)
  if (!safe) return siteConfig.baseUrl
  if (/^https?:\/\//i.test(safe)) return safe
  return `${siteConfig.baseUrl}${safe.startsWith('/') ? safe : `/${safe}`}`
}
