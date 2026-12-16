import type { ConsentChoices, CookieIntegration } from './types'

const PROTECTED = new Set(['kn_session', 'kn_vid', 'kn_cc'])
const loaded = new Set<string>()

const CLEANUP: Record<string, string[]> = {
  ga4: ['_ga', '_gid', '_gat', '_ga_*'],
  gtm: ['_ga', '_gid', '_ga_*'],
  google_ads: ['_gcl_au'],
  meta_pixel: ['_fbp', '_fbc'],
}

type GtagWindow = Window & {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
  fbq?: Fbq
  _fbq?: Fbq
}

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue: unknown[]; loaded?: boolean; version?: string }

function gtagWindow() {
  return window as GtagWindow
}

function safeId(type: string, publicId: string) {
  if (type === 'ga4' && /^G-[A-Z0-9]{4,20}$/.test(publicId)) return publicId
  if (type === 'gtm' && /^GTM-[A-Z0-9]{4,20}$/.test(publicId)) return publicId
  if (type === 'meta_pixel' && /^\d{5,20}$/.test(publicId)) return publicId
  if (type === 'google_ads' && /^AW-\d{5,20}$/.test(publicId)) return publicId
  return null
}

function categoryAllowed(item: CookieIntegration, consent: ConsentChoices | null) {
  if (!item.requiresConsent) return true
  if (!consent) return false
  const key = item.categorySlug as keyof ConsentChoices
  return consent[key] === true
}

function ensureGtag() {
  const target = gtagWindow()
  target.dataLayer = target.dataLayer || []
  if (!target.gtag) {
    target.gtag = (...args: unknown[]) => {
      target.dataLayer?.push(args)
    }
    target.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      functionality_storage: 'denied',
      personalization_storage: 'denied',
      security_storage: 'granted',
    })
  }
  return target.gtag
}

function gtagConfig(id: string) {
  const gtag = ensureGtag()
  gtag('js', new Date())
  gtag('config', id, { anonymize_ip: true })
}

function addScript(id: string, src: string) {
  if (document.querySelector(`script[data-kn-integration="${id}"]`)) return
  const script = document.createElement('script')
  script.async = true
  script.src = src
  script.dataset.knIntegration = id
  document.head.appendChild(script)
}

function load(item: CookieIntegration) {
  const key = `${item.integrationType}:${item.publicId || item.id}`
  if (loaded.has(key)) return
  if (item.integrationType === 'first_party_analytics') {
    loaded.add(key)
    return
  }
  const id = safeId(item.integrationType, item.publicId)
  if (!id) return
  if (item.integrationType === 'ga4' || item.integrationType === 'google_ads') {
    ensureGtag()
    gtagConfig(id)
    addScript(key, `https://www.googletagmanager.com/gtag/js?id=${id}`)
  } else if (item.integrationType === 'gtm') {
    const target = gtagWindow()
    target.dataLayer = target.dataLayer || []
    target.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
    addScript(key, `https://www.googletagmanager.com/gtm.js?id=${id}`)
  } else if (item.integrationType === 'meta_pixel') {
    const target = gtagWindow()
    if (!target.fbq) {
      let fbq!: Fbq
      fbq = ((...args: unknown[]) => {
        if (fbq.callMethod) fbq.callMethod(...args)
        else fbq.queue.push(args)
      }) as Fbq
      fbq.queue = []
      fbq.loaded = true
      fbq.version = '2.0'
      target.fbq = fbq
      target._fbq = fbq
    }
    target.fbq?.('consent', 'grant')
    target.fbq?.('init', id)
    target.fbq?.('track', 'PageView')
    addScript(key, 'https://connect.facebook.net/en_US/fbevents.js')
  }
  loaded.add(key)
}

function unload(item: CookieIntegration) {
  const key = `${item.integrationType}:${item.publicId || item.id}`
  loaded.delete(key)
  document.querySelectorAll(`script[data-kn-integration="${CSS.escape(key)}"]`).forEach((node) => node.remove())
  if (item.integrationType === 'meta_pixel') gtagWindow().fbq?.('consent', 'revoke')
  clearNamedCookies(CLEANUP[item.integrationType] ?? [])
}

export function clearNamedCookies(patterns: string[]) {
  const existing = document.cookie
    .split(';')
    .map((part) => part.split('=')[0]?.trim())
    .filter((name): name is string => Boolean(name))
  const targets = new Set<string>()
  for (const pattern of patterns) {
    if (!pattern || PROTECTED.has(pattern.toLowerCase())) continue
    if (pattern.endsWith('*')) {
      const prefix = pattern.slice(0, -1)
      if (!prefix || PROTECTED.has(prefix.toLowerCase())) continue
      for (const name of existing) {
        if (name.startsWith(prefix)) targets.add(name)
      }
    } else {
      targets.add(pattern)
    }
  }
  for (const name of targets) {
    if (PROTECTED.has(name.toLowerCase())) continue
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`
    document.cookie = `${name}=; Path=/; Max-Age=0`
  }
}

export function clearAnalyticsStorage() {
  const keys: string[] = []
  for (let index = 0; index < sessionStorage.length; index += 1) {
    const key = sessionStorage.key(index)
    if (key?.startsWith('kn:view:')) keys.push(key)
  }
  for (const key of keys) sessionStorage.removeItem(key)
}

export function clearEmbedUnlocks() {
  const keys: string[] = []
  for (let index = 0; index < sessionStorage.length; index += 1) {
    const key = sessionStorage.key(index)
    if (key?.startsWith('kn:embed:')) keys.push(key)
  }
  for (const key of keys) sessionStorage.removeItem(key)
}

export function embedUnlocked(provider: string) {
  try {
    return sessionStorage.getItem(`kn:embed:${provider}`) === '1'
  } catch {
    return false
  }
}

export function unlockEmbed(provider: string) {
  sessionStorage.setItem(`kn:embed:${provider}`, '1')
}

let applied: CookieIntegration[] = []

export function applyIntegrations(
  integrations: CookieIntegration[],
  consent: ConsentChoices | null,
  clearable: Record<string, string[]>,
) {
  const next: CookieIntegration[] = []
  for (const item of integrations) {
    if (item.integrationType === 'first_party_analytics') continue
    if (categoryAllowed(item, consent)) {
      load(item)
      next.push(item)
    }
  }
  for (const item of applied) {
    const still = next.some((candidate) => candidate.id === item.id)
    if (!still) unload(item)
  }
  applied = next
  const analytics = next.some((item) => item.integrationType === 'ga4')
  const ads = next.some((item) => item.integrationType === 'google_ads')
  if (analytics || ads || gtagWindow().gtag) {
    ensureGtag()('consent', 'update', {
      analytics_storage: analytics ? 'granted' : 'denied',
      ad_storage: ads ? 'granted' : 'denied',
      ad_user_data: ads ? 'granted' : 'denied',
      ad_personalization: 'denied',
    })
  }
  if (!consent?.analytics) {
    clearAnalyticsStorage()
    clearNamedCookies(clearable.analytics ?? [])
  }
  if (!consent?.marketing) clearNamedCookies(clearable.marketing ?? [])
  if (!consent?.preferences) clearNamedCookies(clearable.preferences ?? [])
  if (!consent?.personalization) clearNamedCookies(clearable.personalization ?? [])
}

export function embedProvider(src: string): 'youtube' | 'vimeo' | null {
  try {
    const host = new URL(src).hostname.replace(/^www\./, '')
    if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'm.youtube.com' || host === 'youtu.be') {
      return 'youtube'
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') return 'vimeo'
    return null
  } catch {
    return null
  }
}
