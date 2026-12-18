import type { ReactNode } from 'react'
import type { CategorySectionLayout } from '@/components/news/CategoryNewsSection'
import card from '@/components/news/NewsCard.module.css'
import section from '@/components/news/CategoryNewsSection.module.css'
import { useDelayedPending } from '@/lib/useDelayedPending'
import styles from './skeleton.module.css'

function bone(shimmer: boolean, className?: string) {
  return `${styles.bone} ${shimmer ? styles.shimmer : ''} ${className ?? ''}`
}

export function SkeletonText({
  lines = 1,
  width,
  height = '0.85rem',
  shimmer = false,
}: {
  lines?: number
  width?: string
  height?: string
  shimmer?: boolean
}) {
  const widths = width ? Array(lines).fill(width) : ['100%', '94%', '78%', '97%', '64%']
  return (
    <span className={styles.textStack} aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <span
          key={index}
          className={bone(shimmer)}
          style={{ width: widths[index % widths.length], height }}
        />
      ))}
    </span>
  )
}

export function SkeletonImage({
  shimmer = true,
  className,
}: {
  shimmer?: boolean
  className?: string
}) {
  return <span className={bone(shimmer, `${styles.fill} ${className ?? ''}`)} aria-hidden="true" />
}

export function SkeletonAvatar({ size = '2rem' }: { size?: string }) {
  return (
    <span
      className={`${styles.bone} ${styles.avatar}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  )
}

export function SkeletonNewsCard({
  variant = 'vertical',
  shimmer = false,
}: {
  variant?: 'vertical' | 'horizontal' | 'compact'
  shimmer?: boolean
}) {
  return (
    <div className={`${card.card} ${card[variant]}`} aria-hidden="true">
      <div className={card.media}>
        <SkeletonImage shimmer={shimmer} />
      </div>
      <div className={card.body}>
        <SkeletonText width="4.5rem" height="0.7rem" />
        <SkeletonText lines={2} height={variant === 'compact' ? '0.8rem' : '1rem'} shimmer={shimmer && variant === 'vertical'} />
        {variant === 'vertical' && <SkeletonText lines={2} height="0.8rem" />}
        <SkeletonText width="58%" height="0.7rem" />
      </div>
    </div>
  )
}

export function SkeletonFeatured({ shimmer = true }: { shimmer?: boolean }) {
  return (
    <div className={styles.featured} aria-hidden="true">
      <span className={bone(shimmer, styles.fill)} />
      <div className={styles.featuredCopy}>
        <SkeletonText width="5.5rem" height="0.8rem" shimmer={shimmer} />
        <SkeletonText lines={2} height="1.35rem" shimmer={shimmer} />
        <SkeletonText lines={2} height="0.8rem" />
      </div>
    </div>
  )
}

export function SkeletonNewsList({
  count,
  variant = 'horizontal',
  shimmer = false,
}: {
  count: number
  variant?: 'vertical' | 'horizontal' | 'compact'
  shimmer?: boolean
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <SkeletonNewsCard key={index} variant={variant} shimmer={shimmer} />
      ))}
    </>
  )
}

function MainStoryBones({ shimmer, className }: { shimmer: boolean; className?: string }) {
  return (
    <div className={className ?? section.main} aria-hidden="true">
      <div className={section.mainMedia}>
        <SkeletonImage shimmer={shimmer} />
      </div>
      <SkeletonText lines={2} height="1.15rem" shimmer={shimmer} />
      <SkeletonText lines={2} height="0.8rem" />
    </div>
  )
}

export function SkeletonCategorySection({
  layout,
  shimmer = true,
}: {
  layout: CategorySectionLayout
  shimmer?: boolean
}) {
  return (
    <section className={section.section} aria-busy="true" aria-live="polite">
      <span className="sr-only">A carregar secção</span>
      <div aria-hidden="true">
        <span className={bone(false, styles.headingBar)} />
        {layout === 'split' && (
          <div className={section.split}>
            <MainStoryBones shimmer={shimmer} />
            <div className={section.side}>
              <SkeletonNewsList count={3} variant="compact" />
            </div>
          </div>
        )}
        {layout === 'stack' && (
          <div className={section.stack}>
            <MainStoryBones shimmer={shimmer} />
            <div className={section.side}>
              <SkeletonNewsList count={2} variant="compact" />
            </div>
          </div>
        )}
        {layout === 'spotlight' && (
          <div className={section.spotlight}>
            <div className={section.spotlightMain}>
              <div className={section.spotlightMedia}>
                <SkeletonImage shimmer={shimmer} />
              </div>
              <div className={section.spotlightBody}>
                <SkeletonText lines={2} height="1.15rem" shimmer={shimmer} />
                <SkeletonText lines={2} />
              </div>
            </div>
            <div className={section.spotlightRow}>
              <SkeletonNewsList count={3} variant="vertical" shimmer={shimmer} />
            </div>
          </div>
        )}
        {layout === 'mosaic' && (
          <div className={section.mosaic}>
            <div className={section.mosaicLead}>
              <div className={section.mosaicLeadMedia}>
                <SkeletonImage shimmer={shimmer} />
              </div>
              <SkeletonText lines={2} height="1.15rem" shimmer={shimmer} />
            </div>
            <div className={section.mosaicSide}>
              <SkeletonNewsList count={3} variant="horizontal" />
            </div>
          </div>
        )}
        {layout === 'pulse' && (
          <div className={section.pulse}>
            <div className={section.overlayCard}>
              <div className={section.overlayMedia}>
                <SkeletonImage shimmer={shimmer} />
              </div>
            </div>
            <div className={section.pulseSide}>
              <SkeletonText lines={2} />
              <SkeletonText lines={2} />
              <SkeletonText lines={2} />
            </div>
          </div>
        )}
        {layout === 'cinema' && (
          <div className={section.cinema}>
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className={section.overlayCard}>
                <div className={section.overlayMedia}>
                  <SkeletonImage shimmer={shimmer} />
                </div>
              </div>
            ))}
          </div>
        )}
        {layout === 'deck' && (
          <div className={section.deck}>
            <div className={section.deckLead}>
              <div className={section.deckMedia}>
                <SkeletonImage shimmer={shimmer} />
              </div>
              <div className={section.deckLeadBody}>
                <SkeletonText lines={2} height="1.15rem" shimmer={shimmer} />
                <SkeletonText lines={2} />
              </div>
            </div>
            <div className={section.deckSide}>
              <SkeletonNewsList count={3} variant="horizontal" />
            </div>
          </div>
        )}
        {layout === 'wire' && (
          <div className={section.wire}>
            <MainStoryBones shimmer={shimmer} className={section.wireMain} />
            <div className={section.wireList}>
              <SkeletonText lines={2} />
              <SkeletonText lines={2} />
              <SkeletonText lines={2} />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export function SkeletonArticle({ shimmer = true }: { shimmer?: boolean }) {
  return (
    <div aria-hidden="true">
      <SkeletonText width="6rem" height="0.75rem" />
      <div style={{ height: '0.75rem' }} />
      <SkeletonText lines={2} height="1.7rem" shimmer={shimmer} />
      <div style={{ height: '0.75rem' }} />
      <SkeletonText width="72%" height="1rem" />
      <div style={{ height: '0.75rem' }} />
      <SkeletonText width="46%" height="0.75rem" />
      <div className={styles.articleHero}>
        <SkeletonImage shimmer={shimmer} />
      </div>
      <div className={styles.paragraphs}>
        {[100, 97, 93, 100, 88, 96, 74, 100, 91, 62].map((width, index) => (
          <SkeletonText key={index} width={`${width}%`} />
        ))}
      </div>
    </div>
  )
}

export function SkeletonSearchResults({ count = 6 }: { count?: number }) {
  return (
    <div aria-hidden="true">
      <SkeletonNewsList count={count} variant="horizontal" shimmer />
    </div>
  )
}

export function SkeletonRelated({ count = 3 }: { count?: number }) {
  return (
    <div aria-hidden="true">
      <span className={bone(false, styles.headingBar)} />
      <div className={styles.mediaGrid}>
        <SkeletonNewsList count={count} variant="vertical" shimmer />
      </div>
    </div>
  )
}

export function SkeletonMediaGrid({
  count = 4,
  wide = false,
}: {
  count?: number
  wide?: boolean
}) {
  return (
    <div className={styles.mediaGrid} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={styles.mediaCard}>
          <div className={`${styles.mediaThumb} ${wide ? styles.mediaThumbWide : ''}`}>
            <SkeletonImage />
          </div>
          <SkeletonText width="5rem" height="0.7rem" />
          <SkeletonText lines={2} height="1.05rem" shimmer />
        </div>
      ))}
    </div>
  )
}

export function SkeletonTrendList({ count = 8 }: { count?: number }) {
  return (
    <ol className={styles.trendList} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className={styles.trendItem}>
          <SkeletonAvatar size="1.75rem" />
          <SkeletonText width={index % 2 === 0 ? '80%' : '64%'} height="1rem" />
        </li>
      ))}
    </ol>
  )
}

export function SkeletonLiveList({ count = 5 }: { count?: number }) {
  return (
    <div className={styles.liveList} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={styles.liveItem}>
          <SkeletonText width="100%" height="0.8rem" />
          <SkeletonText lines={2} height="0.8rem" />
        </div>
      ))}
    </div>
  )
}

export function SectionError({ children }: { children: ReactNode }) {
  return (
    <p className={styles.inlineError} role="alert">
      {children}
    </p>
  )
}

/** Reserva espaço e só revela o skeleton se o pedido passar de ~250 ms. */
export function DelayedSkeleton({
  pending,
  label,
  reserveClassName,
  children,
}: {
  pending: boolean
  label: string
  reserveClassName?: string
  children: ReactNode
}) {
  const show = useDelayedPending(pending, 250, true)
  if (!pending) return null
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">{label}</span>
      {show ? <div aria-hidden="true">{children}</div> : <div className={reserveClassName ?? styles.sectionReserve} />}
    </div>
  )
}

export function LoadingPage({ label = 'A carregar conteúdo' }: { label?: string }) {
  const show = useDelayedPending(true, 250, true)
  return (
    <div className="container page-shell" aria-busy="true" aria-live="polite">
      <span className="sr-only">{label}</span>
      {show ? (
        <div aria-hidden="true">
          <SkeletonArticle />
        </div>
      ) : (
        <div className={styles.pageReserve} />
      )}
    </div>
  )
}
