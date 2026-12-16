import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { LiveStatusBadge } from '@/components/live/LiveStatusBadge'
import { Seo } from '@/components/seo/Seo'
import { formatDateTime } from '@/lib/format'
import { articlePath } from '@/lib/paths'
import { SkeletonMediaGrid } from '@/components/skeleton/Skeleton'
import { getLiveCoverages, getLiveUpdates } from '@/services/content'
import { useDelayedPending } from '@/lib/useDelayedPending'
import type { LiveCoverageSummary, LiveUpdate } from '@/types'
import styles from './LivePage.module.css'

const REFRESH_MS = 15_000

interface LiveData {
  coverages: LiveCoverageSummary[]
  /** Entradas de demonstração (só quando a API está indisponível ou sem conteúdo) */
  demoUpdates: LiveUpdate[]
}

async function loadLive(): Promise<LiveData> {
  const coverages = await getLiveCoverages()
  const demoUpdates = coverages.length ? [] : await getLiveUpdates()
  // Em modo API sem coberturas, getLiveUpdates devolve [] (estado vazio).
  return { coverages, demoUpdates: demoUpdates.filter((u) => u.isDemo) }
}

function CoverageCard({ item }: { item: LiveCoverageSummary }) {
  const when = item.lastUpdateAt ?? item.startedAt ?? item.scheduledStartAt
  return (
    <li className={styles.coverage}>
      {item.coverUrl && (
        <Link to={`/em-direto/${item.slug}`} className={styles.coverageMedia} tabIndex={-1}>
          <img src={item.coverUrl} alt={item.coverAlt ?? ''} width={320} height={180} loading="lazy" />
        </Link>
      )}
      <div className={styles.coverageBody}>
        <p className={styles.coverageMeta}>
          <LiveStatusBadge status={item.status} />
          <span className="category-tag">{item.categoryName}</span>
        </p>
        <h3>
          <Link to={`/em-direto/${item.slug}`}>{item.title}</Link>
        </h3>
        <p>{item.summary}</p>
        {(item.authorName || when) && (
          <p className="meta">
            {item.authorName && <span>{item.authorName}</span>}
            {item.authorName && when && <span className="meta__sep" aria-hidden="true" />}
            {when && (
              <time dateTime={when}>
                {item.status === 'scheduled' ? 'Início previsto: ' : 'Última actualização: '}
                {formatDateTime(when)}
              </time>
            )}
          </p>
        )}
      </div>
    </li>
  )
}

function CoverageGroup({
  title,
  items,
}: {
  title: string
  items: LiveCoverageSummary[]
}) {
  if (!items.length) return null
  return (
    <section className={styles.group}>
      <h2 className={styles.groupTitle}>{title}</h2>
      <ul className={styles.coverages}>
        {items.map((item) => (
          <CoverageCard key={item.id} item={item} />
        ))}
      </ul>
    </section>
  )
}

export function LivePage() {
  const [data, setData] = useState<LiveData | null>(null)
  const [failed, setFailed] = useState(false)
  const hasActive = useRef(false)
  const loaded = useRef(false)

  useEffect(() => {
    let cancelled = false

    async function run() {
      try {
        const next = await loadLive()
        if (cancelled) return
        loaded.current = true
        hasActive.current = next.coverages.some(
          (c) => c.status === 'live' || c.status === 'paused',
        )
        setData(next)
        setFailed(false)
      } catch {
        if (!cancelled && !loaded.current) setFailed(true)
      }
    }

    run()
    // Actualiza o estado das coberturas enquanto houver alguma em directo/em pausa.
    const timer = window.setInterval(() => {
      if (!document.hidden && hasActive.current) run()
    }, REFRESH_MS)

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [])

  const showSkeleton = useDelayedPending(!data && !failed)
  const active = data?.coverages.filter((c) => c.status === 'live' || c.status === 'paused') ?? []
  const scheduled = data?.coverages.filter((c) => c.status === 'scheduled') ?? []
  const archive = data?.coverages.filter((c) => c.status === 'ended') ?? []

  return (
    <>
      <Seo
        title="Notícias em directo"
        description="Coberturas e cronologia de actualizações noticiosas do Kwanza News."
        path="/em-direto"
      />

      <div className="container page-shell">
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: 'Em directo' },
          ]}
        />
        <h1 className="page-title">Em directo</h1>
        <p className="page-lead">
          Coberturas em curso, agendas e arquivo de actualizações, em Angola e no mundo.
        </p>

        {failed && (
          <div className="empty-state" role="alert">
            Não foi possível carregar as coberturas em directo.
          </div>
        )}
        {!data && !failed && (
          <div aria-busy="true" aria-live="polite">
            <span className="sr-only">A carregar coberturas</span>
            {showSkeleton && (
              <div aria-hidden="true">
                <SkeletonMediaGrid count={3} wide />
              </div>
            )}
          </div>
        )}

        {data && data.demoUpdates.length > 0 && (
          <>
            <div className="demo-banner">
              Estas entradas são conteúdos de demonstração. Não existe ligação a uma fonte de dados em tempo real.
            </div>
            <ol className={styles.timeline}>
              {data.demoUpdates.map((item) => (
                <li key={item.id}>
                  <div className={styles.time}>
                    <time dateTime={item.publishedAt}>{item.time}</time>
                    <span>{formatDateTime(item.publishedAt)}</span>
                  </div>
                  <div className={styles.content}>
                    <span className={styles.badge}>Demo</span>
                    {item.articleSlug ? (
                      <h2>
                        <Link to={articlePath(item.articleSlug)}>{item.title}</Link>
                      </h2>
                    ) : (
                      <h2>{item.title}</h2>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}

        {data && data.demoUpdates.length === 0 && data.coverages.length === 0 && (
          <div className="empty-state">Não existem coberturas em directo de momento.</div>
        )}

        {data && data.coverages.length > 0 && (
          <>
            <CoverageGroup title="Coberturas em curso" items={active} />
            <CoverageGroup title="Agendadas" items={scheduled} />
            <CoverageGroup title="Coberturas encerradas" items={archive} />
            {active.length > 0 && (
              <p className={styles.refresh}>
                Estado actualizado automaticamente a cada {REFRESH_MS / 1000} segundos.
              </p>
            )}
          </>
        )}
      </div>
    </>
  )
}
