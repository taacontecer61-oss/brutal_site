import type { MouseEvent } from 'react'
import { adImageSrc, type AdSlotSlug, type PublicAd } from '@/lib/ads'
import { safeHref } from '@/lib/safeUrl'
import { useAdTracking } from './useAdTracking'
import styles from './AdPlacement.module.css'

interface Props {
  ad: PublicAd | null | undefined
  slot: AdSlotSlug
  variant: 'leaderboard' | 'sidebar' | 'infeed'
  eager?: boolean
}

export function AdPlacement({ ad, slot, variant, eager = false }: Props) {
  const { rootRef, trackClick } = useAdTracking(ad, slot)
  if (!ad) return null

  const href = safeHref(ad.destinationUrl)
  if (!href) return null
  const external = /^https?:\/\//i.test(href)

  function onAuxClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button === 1) trackClick()
  }

  return (
    <aside
      ref={rootRef}
      className={`${styles.slot} ${styles[variant]}`}
      aria-label="Publicidade"
    >
      <span className={styles.kicker}>Publicidade</span>
      <a
        className={styles.link}
        href={href}
        target={ad.openInNewTab ? '_blank' : undefined}
        rel={ad.openInNewTab || external ? 'noopener noreferrer sponsored' : 'sponsored'}
        onClick={trackClick}
        onAuxClick={onAuxClick}
      >
        <img
          src={adImageSrc(ad.imageUrl)}
          alt={ad.altText || ad.name}
          width={ad.width}
          height={ad.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className={styles.image}
        />
      </a>
    </aside>
  )
}
