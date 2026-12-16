import { useEffect } from 'react'
import { apiPost } from '@/lib/api'
import { useConsent } from '@/lib/consent/ConsentContext'
import { readStored } from '@/lib/consent/storage'

export type ViewEntityType = 'article' | 'live_coverage' | 'video' | 'gallery'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Regista uma visualização só com consentimento de estatísticas. Falhas são silenciosas. */
export function trackPageView(entityType: ViewEntityType, entityId: string): void {
  const consent = readStored()
  if (!consent?.analytics) return
  if (!UUID.test(entityId)) return // conteúdo de demonstração não tem UUID
  const key = `kn:view:${entityType}:${entityId}`
  try {
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, '1')
  } catch {
    // sessionStorage indisponível: continua sem deduplicação persistente
  }
  apiPost('/api/public/events/view', { entityType, entityId }, { 'x-kn-consent': consent.visitorId }).catch(
    () => undefined,
  )
}

/** Dispara a visualização uma vez por montagem, depois da autorização de estatísticas. */
export function usePageView(entityType: ViewEntityType, entityId: string | undefined) {
  const { analyticsAllowed } = useConsent()
  useEffect(() => {
    if (entityId && analyticsAllowed) trackPageView(entityType, entityId)
  }, [analyticsAllowed, entityType, entityId])
}
