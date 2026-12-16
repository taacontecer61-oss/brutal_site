import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { PageStatus } from '@/components/common/PageStatus'
import { LoadingPage } from '@/components/skeleton/Skeleton'
import { LiveStatusBadge } from '@/components/live/LiveStatusBadge'
import { Seo } from '@/components/seo/Seo'
import { siteConfig } from '@/data/site'
import { ConsentEmbed } from '@/components/consent/ConsentEmbed'
import { usePageView } from '@/lib/analytics'
import { formatDateTime, formatTime } from '@/lib/format'
import { useAsync } from '@/lib/useAsync'
import { getLiveCoverage, getLiveCoverageUpdates } from '@/services/content'
import type {
  LiveCoverageDelta,
  LiveCoverageDetail,
  LiveCoverageStatus,
  LiveCoverageUpdate,
} from '@/types'
import { NotFoundPage } from './NotFoundPage'
import styles from './LivePage.module.css'

const POLL_MS = 15_000
/** Margem para não perder entradas publicadas entre a consulta e o serverTime. */
const SINCE_OVERLAP_MS = 5_000

function sortUpdates(items: LiveCoverageUpdate[]) {
  return [...items].sort(
    (a, b) => new Date(b.eventAt).getTime() - new Date(a.eventAt).getTime(),
  )
}

function mergeDelta(current: LiveCoverageUpdate[], delta: LiveCoverageDelta) {
  const withdrawn = new Set(delta.withdrawnIds)
  const byId = new Map(current.filter((u) => !withdrawn.has(u.id)).map((u) => [u.id, u]))
  for (const update of delta.updates) byId.set(update.id, update)
  return sortUpdates([...byId.values()])
}

function LiveCoverageView({ initial }: { initial: LiveCoverageDetail }) {
  const [status, setStatus] = useState<LiveCoverageStatus>(initial.status)
  const [updates, setUpdates] = useState(() => sortUpdates(initial.updates))
  const [lastUpdateAt, setLastUpdateAt] = useState(initial.lastUpdateAt)
  const sinceRef = useRef(initial.serverTime)

  usePageView('live_coverage', initial.id)

  const polling = status === 'live' || status === 'paused'

  useEffect(() => {
    if (!polling) return
    let cancelled = false

    async function poll() {
      if (document.hidden) return
      const since = new Date(Date.parse(sinceRef.current) - SINCE_OVERLAP_MS).toISOString()
      try {
        const delta = await getLiveCoverageUpdates(initial.slug, since)
        if (cancelled) return
        sinceRef.current = delta.serverTime
        setStatus(delta.status)
        setLastUpdateAt(delta.lastUpdateAt)
        if (delta.updates.length || delta.withdrawnIds.length) {
          setUpdates((current) => mergeDelta(current, delta))
        }
      } catch {
        // Falha temporária: mantém o que já está no ecrã e tenta no próximo ciclo.
      }
    }

    const timer = window.setInterval(poll, POLL_MS)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [polling, initial.slug])

  const path = `/em-direto/${initial.slug}`
  const ended = status === 'ended'
  const showStream =
    !!initial.streamEmbedUrl && (status === 'live' || status === 'paused')

  return (
    <>
      <Seo
        title={initial.seo.title}
        description={initial.seo.description}
        path={path}
        image={initial.seo.ogImage}
        noindex={initial.seo.noindex}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'LiveBlogPosting',
          headline: initial.title,
          description: initial.seo.description,
          url: `${siteConfig.baseUrl}${path}`,
          coverageStartTime: initial.startedAt ?? initial.scheduledStartAt ?? undefined,
          coverageEndTime: initial.endedAt ?? undefined,
          dateModified: lastUpdateAt ?? undefined,
          publisher: { '@type': 'NewsMediaOrganization', name: siteConfig.name },
          liveBlogUpdate: updates.slice(0, 10).map((u) => ({
            '@type': 'BlogPosting',
            headline: u.title ?? initial.title,
            datePublished: u.publishedAt ?? u.eventAt,
          })),
        }}
      />

      <div className="container page-shell">
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: 'Em directo', to: '/em-direto' },
            { label: initial.title },
          ]}
        />

        <header className={styles.detailHeader}>
          <p className={styles.coverageMeta}>
            <LiveStatusBadge status={status} />
            <Link to={`/${initial.category}`} className="category-tag">
              {initial.categoryName}
            </Link>
          </p>
          <h1 className="page-title">{initial.title}</h1>
          <p className="page-lead">{initial.summary}</p>
          <p className="meta">
            <span>{initial.authorName}</span>
            {lastUpdateAt && (
              <>
                <span className="meta__sep" aria-hidden="true" />
                <time dateTime={lastUpdateAt}>
                  Actualizado {formatDateTime(lastUpdateAt)}
                </time>
              </>
            )}
            {ended && initial.endedAt && (
              <>
                <span className="meta__sep" aria-hidden="true" />
                <time dateTime={initial.endedAt}>
                  Encerrada em {formatDateTime(initial.endedAt)}
                </time>
              </>
            )}
          </p>
        </header>

        {ended && (
          <div className="demo-banner">
            Esta cobertura terminou. As entradas abaixo ficam disponíveis como arquivo.
          </div>
        )}

        {initial.coverUrl && !showStream && (
          <figure className={styles.cover}>
            <img
              src={initial.coverUrl}
              alt={initial.coverAlt ?? initial.title}
              width={1200}
              height={675}
              loading="eager"
              fetchPriority="high"
            />
          </figure>
        )}

        {showStream && initial.streamEmbedUrl && (
          <div className={styles.stream}>
            <ConsentEmbed src={initial.streamEmbedUrl} title={`Emissão: ${initial.title}`} />
          </div>
        )}

        {initial.descriptionHtml && (
          <div
            className={styles.description}
            dangerouslySetInnerHTML={{ __html: initial.descriptionHtml }}
          />
        )}

        {polling && (
          <p className={styles.refresh} role="status">
            {status === 'paused' ? 'Cobertura em pausa. ' : ''}
            A página actualiza automaticamente a cada {POLL_MS / 1000} segundos.
          </p>
        )}

        {updates.length === 0 ? (
          <div className="empty-state">Ainda não existem actualizações publicadas.</div>
        ) : (
          <ol className={styles.timeline}>
            {updates.map((item) => (
              <li key={item.id} className={item.isImportant ? styles.important : undefined}>
                <div className={styles.time}>
                  <time dateTime={item.eventAt}>{formatTime(item.eventAt)}</time>
                  <span>{formatDateTime(item.eventAt)}</span>
                </div>
                <div className={styles.content}>
                  {item.isImportant && <span className={styles.badge}>Importante</span>}
                  {item.title && <h2>{item.title}</h2>}
                  <div
                    className={styles.updateBody}
                    dangerouslySetInnerHTML={{ __html: item.bodyHtml }}
                  />
                  {item.mediaUrl && (
                    <figure className={styles.updateMedia}>
                      <img src={item.mediaUrl} alt={item.mediaCaption ?? ''} loading="lazy" />
                      {item.mediaCaption && <figcaption>{item.mediaCaption}</figcaption>}
                    </figure>
                  )}
                  {item.sourceUrl && (
                    <p className={styles.source}>
                      <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer nofollow">
                        Fonte
                      </a>
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}

        {initial.updatesTotal > updates.length && (
          <p className={styles.refresh}>
            A mostrar as {updates.length} entradas mais recentes de {initial.updatesTotal}.
          </p>
        )}
      </div>
    </>
  )
}

export function LiveDetailPage() {
  const { slug } = useParams()
  const { data, error } = useAsync(
    async () => (slug ? ((await getLiveCoverage(slug)) ?? null) : null),
    [slug],
  )

  if (error) return <PageStatus error />
  if (data === undefined) return <LoadingPage label="A carregar a cobertura" />
  if (data === null) return <NotFoundPage />

  // key: reinicia estado e polling ao mudar de cobertura
  return <LiveCoverageView key={data.id} initial={data} />
}
