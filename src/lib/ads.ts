import { apiGet, apiPost, mediaUrl } from '@/lib/api'

export type AdSlotSlug = 'home_top' | 'header_banner' | 'home_sidebar' | 'home_infeed'

export interface PublicAd {
  id: string
  slot: AdSlotSlug
  name: string
  advertiser: string
  destinationUrl: string
  altText: string
  openInNewTab: boolean
  imageUrl: string
  width: number
  height: number
  mimeType: string
  afterCategorySlug?: string | null
}

export interface PublicAdsResponse {
  generatedAt: string
  slots: {
    home_top: PublicAd | null
    header_banner: PublicAd | null
    home_sidebar: PublicAd | null
    home_infeed: PublicAd[]
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** `crypto.randomUUID` só existe em contexto seguro (HTTPS ou localhost). Em HTTP na rede local usa-se getRandomValues. */
export function createAdId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  const bytes = new Uint8Array(16)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = (Math.random() * 256) | 0
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = [...bytes].map((value) => value.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function adImageSrc(path: string) {
  return mediaUrl(path) ?? path
}

export function getPublicAds() {
  return apiGet<PublicAdsResponse>('/api/public/ads')
}

export function adSessionId() {
  const key = 'kn:ad:sid'
  try {
    const current = sessionStorage.getItem(key)
    if (current && UUID.test(current)) return current
    const created = createAdId()
    sessionStorage.setItem(key, created)
    return created
  } catch {
    return createAdId()
  }
}

export function trackAdEvent(payload: {
  type: 'impression' | 'click' | 'viewable'
  campaignId: string
  slot: AdSlotSlug
  sessionId: string
  viewId: string
  visibleMs?: number
}) {
  return apiPost('/api/public/ads/events', payload).catch(() => undefined)
}
