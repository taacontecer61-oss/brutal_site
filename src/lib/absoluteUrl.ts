import { siteConfig } from '@/data/site'

export function absoluteUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path
  return `${siteConfig.baseUrl}${path.startsWith('/') ? path : `/${path}`}`
}
