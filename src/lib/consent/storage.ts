import { CONSENT_VERSION, EMPTY_CHOICES, type ConsentAction, type ConsentChoices, type PublicCookiePolicy, type StoredConsent } from './types'

const VISITOR_KEY = 'kn_vid'
const DECISION_KEY = 'kn_cc'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function uuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const value = (Math.random() * 16) | 0
    return (char === 'x' ? value : (value & 0x3) | 0x8).toString(16)
  })
}

export function getVisitorId(): string {
  try {
    const current = localStorage.getItem(VISITOR_KEY)
    if (current && UUID.test(current)) return current
    const created = uuid()
    localStorage.setItem(VISITOR_KEY, created)
    return created
  } catch {
    return uuid()
  }
}

export function readStored(): StoredConsent | null {
  try {
    const raw = localStorage.getItem(DECISION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredConsent
    if (!parsed || parsed.necessary !== true || !UUID.test(parsed.visitorId)) return null
    if (!parsed.policyVersion || !parsed.expiresAt || !parsed.action) return null
    return parsed
  } catch {
    return null
  }
}

export function writeStored(consent: StoredConsent) {
  localStorage.setItem(DECISION_KEY, JSON.stringify(consent))
}

export function choicesFor(action: ConsentAction, custom?: Partial<ConsentChoices>): ConsentChoices {
  if (action === 'accept_all') {
    return {
      necessary: true,
      preferences: true,
      analytics: true,
      marketing: true,
      personalization: true,
    }
  }
  if (action === 'reject_optional' || action === 'withdraw') return { ...EMPTY_CHOICES }
  return {
    necessary: true,
    preferences: custom?.preferences === true,
    analytics: custom?.analytics === true,
    marketing: custom?.marketing === true,
    personalization: custom?.personalization === true,
  }
}

export function decisionIsCurrent(consent: StoredConsent, policy: PublicCookiePolicy, now = Date.now()) {
  return (
    consent.consentVersion === policy.consentVersion &&
    consent.consentVersion === CONSENT_VERSION &&
    consent.policyVersion === policy.materialPolicyVersion &&
    Date.parse(consent.expiresAt) > now
  )
}
