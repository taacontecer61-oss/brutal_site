import { Link, useSearchParams } from 'react-router-dom'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { Pagination } from '@/components/common/Pagination'
import { NewsCard } from '@/components/news/NewsCard'
import { Seo } from '@/components/seo/Seo'
import { formatMonthYear, months } from '@/lib/format'
import { PageStatus } from '@/components/common/PageStatus'
import { DelayedSkeleton, SkeletonNewsList } from '@/components/skeleton/Skeleton'
import { useAsync } from '@/lib/useAsync'
import { useIsDemo } from '@/lib/useContentMode'
import {
  getArchivePage,
  getArchiveYears,
} from '@/services/content'
import styles from './ArchivePage.module.css'

export function ArchivePage() {
  const [params, setParams] = useSearchParams()
  const yearParam = params.get('ano')
  const monthParam = params.get('mes')
  const dayParam = params.get('dia')

  const page = Math.max(1, Number(params.get('page') || 1) || 1)

  const isDemo = useIsDemo()
  const { data, error, loading, refreshing } = useAsync(async () => {
    const years = await getArchiveYears()
    const selected = yearParam ? Number(yearParam) : years[0]
    const month = monthParam ? Number(monthParam) : undefined
    const day = dayParam ? Number(dayParam) : undefined
    const archive =
      selected && !Number.isNaN(selected)
        ? await getArchivePage(selected, month, day, page)
        : { items: [], total: 0, page: 1, pageSize: 12, totalPages: 1 }
    return { years, year: selected, archive }
  }, [yearParam, monthParam, dayParam, page], { keepPrevious: true })

  if (error && !data) return <PageStatus error />

  const years = data?.years ?? []
  const year = data?.year
  const archive = data?.archive
  const month = monthParam ? Number(monthParam) : undefined
  const day = dayParam ? Number(dayParam) : undefined

  function setFilter(next: { ano?: number; mes?: number; dia?: number }) {
    const p = new URLSearchParams()
    if (next.ano) p.set('ano', String(next.ano))
    if (next.mes) p.set('mes', String(next.mes))
    if (next.dia) p.set('dia', String(next.dia))
    setParams(p)
  }

  const heading =
    year && month && day
      ? `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`
      : year && month
        ? formatMonthYear(year, month)
        : year
          ? `Arquivo de ${year}`
          : 'Arquivo'

  return (
    <>
      <Seo
        title="Arquivo"
        description="Consulte notícias do Kwanza News por data, mês e ano."
        path="/arquivo"
      />

      <div className="container page-shell">
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: 'Arquivo' },
          ]}
        />
        <h1 className="page-title">Arquivo</h1>
        <p className="page-lead">
          {isDemo
            ? 'Organização cronológica das notícias. A ligação à redacção está temporariamente indisponível.'
            : 'Consulte o arquivo editorial por ano, mês e dia.'}
        </p>

        <div className={styles.filters}>
          <div className={styles.group}>
            <span className={styles.label}>Ano</span>
            <div className={styles.chips}>
              {years.map((y) => (
                <button
                  key={y}
                  type="button"
                  className={y === year ? styles.active : undefined}
                  onClick={() => setFilter({ ano: y })}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>

          {year && (
            <div className={styles.group}>
              <span className={styles.label}>Mês</span>
              <div className={styles.chips}>
                <button
                  type="button"
                  className={!month ? styles.active : undefined}
                  onClick={() => setFilter({ ano: year })}
                >
                  Todos
                </button>
                {months.map((name, i) => (
                  <button
                    key={name}
                    type="button"
                    className={month === i + 1 ? styles.active : undefined}
                    onClick={() => setFilter({ ano: year, mes: i + 1 })}
                  >
                    {name.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {!data && (
          <DelayedSkeleton pending={loading} label="A carregar o arquivo">
            <div className={styles.list}>
              <SkeletonNewsList count={6} variant="horizontal" shimmer />
            </div>
          </DelayedSkeleton>
        )}

        {archive && (
          <>
            <h2 className={styles.heading}>{heading}</h2>
            <p className={styles.count}>
              {archive.total === 1 ? '1 notícia' : `${archive.total} notícias`}
            </p>
            {error ? (
              <p role="alert">Não foi possível actualizar o arquivo. A mostrar o resultado anterior.</p>
            ) : null}

            {archive.items.length === 0 ? (
              <div className="empty-state">Não existem notícias para este período.</div>
            ) : (
              <div className={styles.list} aria-busy={refreshing || undefined}>
                {archive.items.map((article) => (
                  <NewsCard key={article.slug} article={article} variant="horizontal" />
                ))}
              </div>
            )}
            <Pagination page={archive.page} totalPages={archive.totalPages} />
          </>
        )}

        <p className={styles.back}>
          <Link to="/">Voltar ao início</Link>
        </p>
      </div>
    </>
  )
}
