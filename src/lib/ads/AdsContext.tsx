import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { getPublicAds, type PublicAd, type PublicAdsResponse } from '@/lib/ads'

interface AdsContextValue {
  ready: boolean
  homeTop: PublicAd | null
  headerBanner: PublicAd | null
  homeSidebar: PublicAd | null
  homeInfeed: PublicAd[]
}

const EMPTY: PublicAdsResponse['slots'] = {
  home_top: null,
  header_banner: null,
  home_sidebar: null,
  home_infeed: [],
}

const AdsContext = createContext<AdsContextValue>({
  ready: false,
  homeTop: null,
  headerBanner: null,
  homeSidebar: null,
  homeInfeed: [],
})

export function AdsProvider({ children }: { children: ReactNode }) {
  const [slots, setSlots] = useState(EMPTY)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const data = await getPublicAds()
        if (!cancelled) {
          setSlots({
            home_top: data.slots.home_top,
            header_banner: data.slots.header_banner,
            home_sidebar: data.slots.home_sidebar,
            home_infeed: Array.isArray(data.slots.home_infeed) ? data.slots.home_infeed : [],
          })
        }
      } catch {
        if (!cancelled) setSlots(EMPTY)
      } finally {
        if (!cancelled) setReady(true)
      }
    }

    void load()
    const timer = window.setInterval(() => void load(), 30_000)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [])

  const value = useMemo<AdsContextValue>(
    () => ({
      ready,
      homeTop: slots.home_top,
      headerBanner: slots.header_banner,
      homeSidebar: slots.home_sidebar,
      homeInfeed: slots.home_infeed,
    }),
    [ready, slots],
  )

  return <AdsContext.Provider value={value}>{children}</AdsContext.Provider>
}

export function useAds() {
  return useContext(AdsContext)
}
