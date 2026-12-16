import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { apiGet, apiJson } from '@/lib/api'
import { applyIntegrations, clearEmbedUnlocks } from './scriptGate'
import { choicesFor, decisionIsCurrent, getVisitorId, readStored, writeStored } from './storage'
import {
  CONSENT_VERSION,
  type ConsentAction,
  type ConsentChoices,
  type PublicCookiePolicy,
  type StoredConsent,
} from './types'

type SaveResult = { ok: true } | { ok: false; message: string }

type ConsentValue = {
  ready: boolean
  policy: PublicCookiePolicy | null
  consent: StoredConsent | null
  analyticsAllowed: boolean
  marketingAllowed: boolean
  disabledGates: string[]
  bannerOpen: boolean
  preferencesOpen: boolean
  error: string | null
  pending: boolean
  openPreferences: () => void
  closePreferences: () => void
  openCustomize: () => void
  save: (action: ConsentAction, custom?: Partial<ConsentChoices>) => Promise<SaveResult>
}

const fallback: ConsentValue = {
  ready: false,
  policy: null,
  consent: null,
  analyticsAllowed: false,
  marketingAllowed: false,
  disabledGates: [],
  bannerOpen: false,
  preferencesOpen: false,
  error: null,
  pending: false,
  openPreferences: () => undefined,
  closePreferences: () => undefined,
  openCustomize: () => undefined,
  save: async () => ({ ok: false, message: 'O consentimento ainda não está disponível.' }),
}

const ConsentContext = createContext<ConsentValue>(fallback)

function emptyClear() {
  return { necessary: [], preferences: [], analytics: [], marketing: [], personalization: [] }
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [policy, setPolicy] = useState<PublicCookiePolicy | null>(null)
  const [consent, setConsent] = useState<StoredConsent | null>(() => readStored())
  const [bannerOpen, setBannerOpen] = useState(() => {
    const stored = readStored()
    return !stored || Date.parse(stored.expiresAt) <= Date.now()
  })
  const [preferencesOpen, setPreferencesOpen] = useState(false)
  const [fromBanner, setFromBanner] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [ready, setReady] = useState(false)

  const publish = useCallback((next: StoredConsent | null, currentPolicy: PublicCookiePolicy | null) => {
    applyIntegrations(
      currentPolicy?.integrations ?? [],
      next,
      currentPolicy?.clearableCookies ?? emptyClear(),
    )
  }, [])

  useEffect(() => {
    let cancel = false
    apiGet<PublicCookiePolicy>('/api/cookies/policy')
      .then((nextPolicy) => {
        if (cancel) return
        setPolicy(nextPolicy)
        const local = readStored()
        if (!local || !decisionIsCurrent(local, nextPolicy)) {
          setBannerOpen(true)
          setConsent(local && decisionIsCurrent(local, nextPolicy) ? local : local)
          publish(null, nextPolicy)
          const visitorId = getVisitorId()
          apiJson('/api/consent/notice', 'POST', {
            visitorId,
            policyVersion: nextPolicy.materialPolicyVersion,
          }).catch(() => undefined)
        } else {
          setConsent(local)
          setBannerOpen(false)
          publish(local, nextPolicy)
          if (!local.synced) void persist(local, nextPolicy, false)
        }
        setReady(true)
      })
      .catch(() => {
        if (cancel) return
        const local = readStored()
        if (!local || Date.parse(local.expiresAt) <= Date.now()) {
          setBannerOpen(true)
          publish(null, null)
        } else {
          publish(local, null)
        }
        setReady(true)
      })
    return () => {
      cancel = true
    }
    // persist is stable enough for the boot retry below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publish])

  async function persist(local: StoredConsent, currentPolicy: PublicCookiePolicy, update: boolean): Promise<SaveResult> {
    const withdraw = local.action === 'withdraw'
    const path = withdraw ? '/api/consent/withdraw' : update ? '/api/consent/preferences' : '/api/consent'
    const method = withdraw || !update ? 'POST' : 'PUT'
    const body = withdraw
      ? { visitorId: local.visitorId, policyVersion: currentPolicy.materialPolicyVersion }
      : {
          visitorId: local.visitorId,
          action: local.action,
          policyVersion: currentPolicy.materialPolicyVersion,
          preferences: {
            preferences: local.preferences,
            analytics: local.analytics,
            marketing: local.marketing,
            personalization: local.personalization,
          },
        }
    try {
      const saved = await apiJson<{
        policyVersion: string
        consentVersion: string
        decidedAt: string
        expiresAt: string
        preferences: boolean
        analytics: boolean
        marketing: boolean
        personalization: boolean
        action: ConsentAction
      }>(path, method, body)
      const stored: StoredConsent = {
        ...local,
        action: saved.action ?? local.action,
        preferences: saved.preferences,
        analytics: saved.analytics,
        marketing: saved.marketing,
        personalization: saved.personalization,
        policyVersion: saved.policyVersion,
        consentVersion: saved.consentVersion || CONSENT_VERSION,
        decidedAt: saved.decidedAt,
        expiresAt: saved.expiresAt,
        synced: true,
      }
      writeStored(stored)
      setConsent(stored)
      return { ok: true }
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível guardar a escolha.'
      return { ok: false, message }
    }
  }

  const save = useCallback(
    async (action: ConsentAction, custom?: Partial<ConsentChoices>): Promise<SaveResult> => {
      setError(null)
      const choices = choicesFor(action, custom)
      const visitorId = consent?.visitorId || getVisitorId()
      const currentPolicy = policy
      const blocking = action === 'reject_optional' || action === 'withdraw' || !Object.entries(choices).some(([key, value]) => key !== 'necessary' && value)
      const provisional: StoredConsent = {
        ...choices,
        visitorId,
        action,
        policyVersion: currentPolicy?.materialPolicyVersion ?? consent?.policyVersion ?? '2026.1',
        consentVersion: currentPolicy?.consentVersion ?? CONSENT_VERSION,
        decidedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + (currentPolicy?.ttlDays ?? 180) * 86400000).toISOString(),
        synced: false,
      }
      if (!choices.marketing) clearEmbedUnlocks()
      if (blocking) {
        writeStored(provisional)
        setConsent(provisional)
        publish(provisional, currentPolicy)
      }
      if (!currentPolicy) {
        const message = 'Não foi possível contactar o servidor para registar a escolha.'
        setError(message)
        if (blocking) {
          setBannerOpen(false)
          setPreferencesOpen(false)
        }
        return { ok: false, message }
      }
      setPending(true)
      const result = await persist(
        { ...provisional, policyVersion: currentPolicy.materialPolicyVersion },
        currentPolicy,
        Boolean(consent?.synced),
      )
      setPending(false)
      if (!result.ok) {
        setError(result.message)
        if (result.message.toLowerCase().includes('política')) setBannerOpen(true)
        if (!blocking) return result
      }
      const finalConsent = readStored() ?? provisional
      publish(finalConsent, currentPolicy)
      setBannerOpen(false)
      setPreferencesOpen(false)
      return result.ok ? result : { ok: true }
    },
    [consent?.policyVersion, consent?.visitorId, policy, publish],
  )

  const openPreferences = useCallback(() => {
    setFromBanner(false)
    setPreferencesOpen(true)
    setError(null)
  }, [])

  const openCustomize = useCallback(() => {
    setFromBanner(true)
    setPreferencesOpen(true)
    setError(null)
  }, [])

  const closePreferences = useCallback(() => {
    setPreferencesOpen(false)
    if (fromBanner) setBannerOpen(true)
  }, [fromBanner])

  const analyticsAllowed = Boolean(
    ready && policy?.firstPartyAnalytics && consent?.analytics && policy && decisionIsCurrent(consent, policy),
  )
  const marketingAllowed = Boolean(
    ready && consent?.marketing && policy && decisionIsCurrent(consent, policy),
  )

  const value = useMemo<ConsentValue>(
    () => ({
      ready,
      policy,
      consent,
      analyticsAllowed,
      marketingAllowed,
      disabledGates: policy?.disabledGates ?? [],
      bannerOpen,
      preferencesOpen,
      error,
      pending,
      openPreferences,
      closePreferences,
      openCustomize,
      save,
    }),
    [
      analyticsAllowed,
      bannerOpen,
      closePreferences,
      consent,
      error,
      marketingAllowed,
      openCustomize,
      openPreferences,
      pending,
      policy,
      preferencesOpen,
      ready,
      save,
    ],
  )

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>
}

export function useConsent() {
  return useContext(ConsentContext)
}
