import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { Pagination } from '@/components/common/Pagination'
import { NewsCard } from '@/components/news/NewsCard'
import { Seo } from '@/components/seo/Seo'
import { DelayedSkeleton, SkeletonNewsList } from '@/components/skeleton/Skeleton'
import { useAsync } from '@/lib/useAsync'
import { searchArticles } from '@/services/content'
import styles from './SearchPage.module.css'

const PAGE_SIZE = 8

export function SearchPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const page = Number(params.get('page') || '1') || 1
  const [input, setInput] = useState(q)

  useEffect(() => {
    setInput(q)
  }, [q])

  const { data, loading, error, refreshing } = useAsync(
    () => searchArticles(q, page, PAGE_SIZE),
    [q, page],
    { enabled: Boolean(q), keepPrevious: true },
  )
  const { items, totalPages, page: current, total } = data ?? {
    items: [],
    totalPages: 1,
    page: 1,
    total: 0,
  }

  const suggestions = ['economia', 'Girabola', 'cultura', 'tecnologia', 'saúde']

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next = new URLSearchParams()
    if (input.trim()) next.set('q', input.trim())
    setParams(next)
  }

  return (
    <>
      <Seo
        title={q ? `Pesquisa: ${q}` : 'Pesquisa'}
        description="Pesquise notícias no portal Kwanza News."
        path={`/pesquisa${q ? `?q=${encodeURIComponent(q)}` : ''}`}
        noindex
      />

      <div className="container page-shell">
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: 'Pesquisa' },
          ]}
        />
        <h1 className="page-title">Pesquisa</h1>

        <form className={styles.form} onSubmit={onSubmit} role="search">
          <label htmlFor="search-q" className="sr-only">
            Termo de pesquisa
          </label>
          <input
            id="search-q"
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pesquisar notícias…"
          />
          <button type="submit" className="btn btn--primary">
            Pesquisar
          </button>
        </form>

        {!q && (
          <div className={styles.suggestions}>
            <p>Sugestões:</p>
            <ul>
              {suggestions.map((s) => (
                <li key={s}>
                  <Link to={`/pesquisa?q=${encodeURIComponent(s)}`}>{s}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {q && !!error && (
          <div className="empty-state" role="alert">
            Não foi possível realizar a pesquisa. Tente novamente dentro de instantes.
          </div>
        )}

        {q && loading && !data && (
          <DelayedSkeleton pending label="A carregar resultados da pesquisa">
            <div className={styles.grid}>
              <SkeletonNewsList count={6} variant="horizontal" shimmer />
            </div>
          </DelayedSkeleton>
        )}

        {q && refreshing && <p className={`${styles.count} sr-only`}>A actualizar resultados.</p>}

        {q && !loading && !error && (
          <p className={styles.count}>
            {total === 0
              ? `Sem resultados para «${q}».`
              : `${total} resultado${total === 1 ? '' : 's'} para «${q}».`}
          </p>
        )}

        {q && !loading && !error && total === 0 && (
          <div className="empty-state">
            <p>Tente outro termo ou explore as categorias principais.</p>
            <div className={styles.suggestions}>
              <ul>
                {suggestions.map((s) => (
                  <li key={s}>
                    <Link to={`/pesquisa?q=${encodeURIComponent(s)}`}>{s}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {!(q && loading && !data) && (
          <div className={styles.grid} aria-busy={refreshing || undefined}>
            {items.map((article) => (
              <NewsCard key={article.slug} article={article} variant="horizontal" />
            ))}
          </div>
        )}

        <Pagination page={current} totalPages={totalPages} />
      </div>
    </>
  )
}
