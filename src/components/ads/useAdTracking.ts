import { useEffect, useRef } from 'react'
import { adSessionId, createAdId, trackAdEvent, type AdSlotSlug, type PublicAd } from '@/lib/ads'

export function useAdTracking(ad: PublicAd | null | undefined, slot: AdSlotSlug) {
  const rootRef = useRef<HTMLElement | null>(null)
  const viewIdRef = useRef(createAdId())
  const visibleMsRef = useRef(0)
  const impressionSent = useRef(false)
  const lastTick = useRef<number | null>(null)
  const lastSentMs = useRef(0)
  const visibleEnough = useRef(false)

  useEffect(() => {
    viewIdRef.current = createAdId()
    visibleMsRef.current = 0
    impressionSent.current = false
    lastTick.current = null
    visibleEnough.current = false
    lastSentMs.current = 0
  }, [ad?.id, slot])

  useEffect(() => {
    if (!ad) return
    const node = rootRef.current
    if (!node) return

    const sessionId = adSessionId()
    const viewId = viewIdRef.current

    const flushViewable = (force = false) => {
      const visibleMs = Math.round(visibleMsRef.current)
      if (visibleMs < 250) return
      if (!force && visibleMs - lastSentMs.current < 4000) return
      if (visibleMs <= lastSentMs.current) return
      lastSentMs.current = visibleMs
      void trackAdEvent({
        type: 'viewable',
        campaignId: ad.id,
        slot,
        sessionId,
        viewId,
        visibleMs,
      })
    }

    const tick = () => {
      const now = performance.now()
      if (visibleEnough.current && document.visibilityState === 'visible' && lastTick.current != null) {
        visibleMsRef.current += now - lastTick.current
      }
      lastTick.current = now
      if (!impressionSent.current && visibleMsRef.current >= 1000) {
        impressionSent.current = true
        void trackAdEvent({
          type: 'impression',
          campaignId: ad.id,
          slot,
          sessionId,
          viewId,
          visibleMs: Math.round(visibleMsRef.current),
        })
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        visibleEnough.current = Boolean(entry && entry.intersectionRatio >= 0.5)
        lastTick.current = performance.now()
      },
      { threshold: [0, 0.5, 1] },
    )
    observer.observe(node)

    const interval = window.setInterval(() => {
      tick()
      flushViewable()
    }, 1000)

    const onVisibility = () => {
      lastTick.current = performance.now()
      if (document.visibilityState !== 'visible') flushViewable(true)
    }
    const onPageHide = () => {
      tick()
      flushViewable(true)
    }

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', onPageHide)

    return () => {
      tick()
      flushViewable(true)
      observer.disconnect()
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', onPageHide)
    }
  }, [ad, slot])

  function trackClick() {
    if (!ad) return
    void trackAdEvent({
      type: 'click',
      campaignId: ad.id,
      slot,
      sessionId: adSessionId(),
      viewId: viewIdRef.current,
    })
  }

  return { rootRef, trackClick }
}
