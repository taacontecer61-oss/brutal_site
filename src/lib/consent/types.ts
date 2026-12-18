export const CONSENT_VERSION = '1'

export type ConsentAction = 'accept_all' | 'reject_optional' | 'custom' | 'withdraw'

export type ConsentChoices = {
  necessary: true
  preferences: boolean
  analytics: boolean
  marketing: boolean
  personalization: boolean
}

export type CategorySlug = keyof ConsentChoices

export type StoredConsent = ConsentChoices & {
  visitorId: string
  action: ConsentAction
  policyVersion: string
  consentVersion: string
  decidedAt: string
  expiresAt: string
  synced: boolean
}

export type CookieCategory = {
  id: string
  slug: CategorySlug | string
  name: string
  description: string
  purpose: string
  examples: string
  isEssential: boolean
  isActive: boolean
}

export type CookieIntegration = {
  id: string
  slug: string
  name: string
  provider: string
  integrationType: 'first_party_analytics' | 'ga4' | 'gtm' | 'meta_pixel' | 'google_ads' | string
  publicId: string
  categorySlug: string
  requiresConsent: boolean
}

export type PublicCookiePolicy = {
  consentVersion: string
  materialPolicyVersion: string
  ttlDays: number
  rules: {
    jurisdiction: string
    jurisdictionLabel: string
    strictOptIn: boolean
  }
  policy: {
    version: string
    title: string
    content: string
    effectiveAt: string | null
  } | null
  categories: CookieCategory[]
  inventory: Array<{
    id: string
    categorySlug: string
    cookieName: string
    provider: string
    purpose: string
    duration: string
    domain: string
    cookieType: string
    requiresConsent: boolean
    usedOn: string
    gateKey: string | null
  }>
  integrations: CookieIntegration[]
  clearableCookies: Record<string, string[]>
  disabledGates: string[]
  firstPartyAnalytics: boolean
}

export const EMPTY_CHOICES: ConsentChoices = {
  necessary: true,
  preferences: false,
  analytics: false,
  marketing: false,
  personalization: false,
}
