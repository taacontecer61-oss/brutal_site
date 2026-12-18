import type { MouseEvent } from 'react'
import { adImageSrc } from '@/lib/ads'
import { safeHref } from '@/lib/safeUrl'
import { useAds } from '@/lib/ads/AdsContext'
import { useAdTracking } from '@/components/ads/useAdTracking'
import styles from './AdvertisingBanner.module.css'

export function AdvertisingBanner() {
  const { headerBanner } = useAds()
  const { rootRef, trackClick } = useAdTracking(headerBanner, 'header_banner')
  if (!headerBanner) return null

  const href = safeHref(headerBanner.destinationUrl)
  if (!href) return null
  const external = /^https?:\/\//i.test(href)

  function onAuxClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button === 1) trackClick()
  }

  return (
    <a
      ref={(node) => {
        rootRef.current = node
      }}
      href={href}
      className={styles.banner}
      aria-label="Publicidade"
      target={headerBanner.openInNewTab ? '_blank' : undefined}
      rel={headerBanner.openInNewTab || external ? 'noopener noreferrer sponsored' : 'sponsored'}
      onClick={trackClick}
      onAuxClick={onAuxClick}
    >
      <span className={styles.kicker}>Publicidade</span>
      <img
        src={adImageSrc(headerBanner.imageUrl)}
        alt={headerBanner.altText || headerBanner.name}
        className={styles.image}
        width={headerBanner.width}
        height={headerBanner.height}
        loading="eager"
        decoding="async"
      />
    </a>
  )
}
