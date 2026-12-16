import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { categoryLabel } from '@/lib/categoryLabel'
import { formatShortDate } from '@/lib/format'
import { articlePath } from '@/lib/paths'
import { getMostRead, searchArticles } from '@/services/content'
import { PLACEHOLDER_IMAGE } from '@/services/publicApi'
import { DelayedSkeleton, SkeletonNewsList, SkeletonTrendList } from '@/components/skeleton/Skeleton'
import type { NewsArticle } from '@/types'
import styles from './SearchOverlay.module.css'

const DEBOUNCE_MS = 280
const HOT_LIMIT = 6
const RESULT_LIMIT = 8
const MIN_QUERY = 2

interface Props {
  open: boolean
  onClose: () => void
  onSubmit: (query: string) => void
}

function formatViews(views: number): string {
  return `${views.toLocaleString('pt-PT')} visualizaç${views === 1 ? 'ão' : 'ões'}`
}

function thumbSrc(article: NewsArticle): string {
  return article.imageThumb || article.image || PLACEHOLDER_IMAGE
}

export function SearchOverlay({ open, onClose, onSubmit }: Props) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [hotArticles, setHotArticles] = useState<NewsArticle[]>([])
  const [results, setResults] = useState<NewsArticle[]>([])
  const [hotLoading, setHotLoading] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [hotError, setHotError] = useState(false)
  const [searchError, setSearchError] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const requestIdRef = useRef(0)
  const titleId = useId()
  const listboxId = useId()

  const trimmed = query.trim()
  const mode = trimmed.length >= MIN_QUERY ? 'results' : 'hot'
  const items = mode === 'results' ? results : hotArticles
  const loading = mode === 'results' ? searchLoading : hotLoading
  const error = mode === 'results' ? searchError : hotError

  useEffect(() => {
    if (!open) return
    setQuery('')
    setDebouncedQuery('')
    setResults([])
    setSearchError(false)
    setActiveIndex(-1)
    setHotLoading(true)
    setHotError(false)
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [open])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    setHotLoading(true)
    getMostRead(HOT_LIMIT)
      .then((articles) => {
        if (!cancelled) {
          setHotArticles(articles.slice(0, HOT_LIMIT))
          setHotError(false)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHotArticles([])
          setHotError(true)
        }
      })
      .finally(() => {
        if (!cancelled) setHotLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [query, open])

  useEffect(() => {
    if (!open) return
    const q = debouncedQuery
    if (q.length < MIN_QUERY) {
      setResults([])
      setSearchLoading(false)
      setSearchError(false)
      setActiveIndex(-1)
      return
    }

    const requestId = ++requestIdRef.current
    setSearchLoading(true)
    setSearchError(false)
    setActiveIndex(-1)

    searchArticles(q, 1, RESULT_LIMIT)
      .then((page) => {
        if (requestId !== requestIdRef.current) return
        setResults(page.items)
        setSearchError(false)
      })
      .catch(() => {
        if (requestId !== requestIdRef.current) return
        setSearchError(true)
      })
      .finally(() => {
        if (requestId === requestIdRef.current) setSearchLoading(false)
      })
  }, [debouncedQuery, open])

  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return
    const option = listRef.current.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
    option?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  if (!open) return null

  function onFormSubmit(e: FormEvent) {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    if (activeIndex >= 0 && items[activeIndex]) {
      onClose()
      navigate(articlePath(items[activeIndex].slug))
      return
    }
    onSubmit(q)
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
      return
    }
    if (!items.length) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (i + 1) % items.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (i <= 0 ? items.length - 1 : i - 1))
    } else if (e.key === 'Home') {
      e.preventDefault()
      setActiveIndex(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setActiveIndex(items.length - 1)
    }
  }

  const showEmptyResults =
    mode === 'results' &&
    !loading &&
    !error &&
    debouncedQuery.length >= MIN_QUERY &&
    results.length === 0

  const activeId =
    activeIndex >= 0 && items[activeIndex] ? `${listboxId}-option-${activeIndex}` : undefined

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className={styles.panel}>
        <div className={styles.head}>
          <h2 id={titleId}>Pesquisar</h2>
          <button type="button" aria-label="Fechar pesquisa" onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        <form className={styles.form} role="search" onSubmit={onFormSubmit}>
          <label htmlFor="site-search" className="sr-only">
            Termo de pesquisa
          </label>
          <div className={styles.field}>
            <Search size={20} aria-hidden="true" />
            <input
              id="site-search"
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActiveIndex(-1)
              }}
              onKeyDown={onKeyDown}
              placeholder="Pesquisar notícias…"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              aria-autocomplete="list"
              aria-controls={listboxId}
              aria-expanded={true}
              aria-activedescendant={activeId}
            />
            {loading && (
              <span className={styles.spinner} aria-hidden="true" title="A carregar" />
            )}
          </div>
          <button type="submit" className="btn btn--primary">
            Pesquisar
          </button>
        </form>

        <div className={styles.resultsRegion} aria-live="polite" aria-busy={loading || undefined}>
          {mode === 'hot' && (
            <p className={styles.sectionLabel} id={`${listboxId}-label`}>
              Em Alta
            </p>
          )}
          {mode === 'results' && !showEmptyResults && !error && (
            <p className={styles.sectionLabel} id={`${listboxId}-label`}>
              Resultados
            </p>
          )}

          {error && (
            <p className={styles.status} role="alert">
              {mode === 'hot'
                ? 'Não foi possível carregar os artigos em alta.'
                : 'Não foi possível realizar a pesquisa. Tente novamente.'}
            </p>
          )}

          {!error && loading && items.length === 0 && (
            <DelayedSkeleton pending label={mode === 'hot' ? 'A carregar em alta' : 'A carregar resultados'}>
              {mode === 'hot' ? (
                <SkeletonTrendList count={6} />
              ) : (
                <SkeletonNewsList count={4} variant="horizontal" shimmer />
              )}
            </DelayedSkeleton>
          )}
          {!error && loading && items.length > 0 && (
            <p className="sr-only">A actualizar resultados.</p>
          )}

          {showEmptyResults && (
            <div className={styles.empty}>
              <p>Não encontrámos artigos correspondentes à sua pesquisa.</p>
              <p className={styles.emptyHint}>
                Experimenta outras palavras ou um termo mais curto.
              </p>
            </div>
          )}

          {items.length > 0 && (
            <ul
              id={listboxId}
              ref={listRef}
              className={styles.list}
              role="listbox"
              aria-labelledby={`${listboxId}-label`}
            >
              {items.map((article, index) => {
                const categoryName = categoryLabel(article.category, '')
                const isActive = index === activeIndex
                const isHot = mode === 'hot'

                return (
                  <li key={article.id ?? article.slug} role="presentation">
                    <Link
                      id={`${listboxId}-option-${index}`}
                      to={articlePath(article.slug)}
                      className={`${styles.item} ${isActive ? styles.itemActive : ''} ${
                        isHot ? styles.itemHot : styles.itemResult
                      }`}
                      role="option"
                      aria-selected={isActive}
                      data-index={index}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={onClose}
                    >
                      {isHot ? (
                        <span className={styles.rank} aria-hidden="true">
                          {index + 1}
                        </span>
                      ) : (
                        <span className={styles.thumb}>
                          <img
                            src={thumbSrc(article)}
                            alt=""
                            width={72}
                            height={48}
                            loading="lazy"
                            decoding="async"
                          />
                        </span>
                      )}
                      <span className={styles.itemBody}>
                        <span className={styles.itemTitle}>{article.title}</span>
                        <span className={styles.itemMeta}>
                          {categoryName && (
                            <span className={styles.itemCategory}>{categoryName}</span>
                          )}
                          {isHot && article.views != null && article.views > 0 && (
                            <>
                              <span className={styles.dot} aria-hidden="true" />
                              <span>{formatViews(article.views)}</span>
                            </>
                          )}
                          {article.publishedAt && (
                            <>
                              <span className={styles.dot} aria-hidden="true" />
                              <time dateTime={article.publishedAt}>
                                {formatShortDate(article.publishedAt)}
                              </time>
                            </>
                          )}
                        </span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}

          {mode === 'hot' && !loading && !error && hotArticles.length === 0 && (
            <p className={styles.status}>Ainda não há artigos em alta para mostrar.</p>
          )}
        </div>
      </div>
      <button type="button" className={styles.backdrop} aria-label="Fechar" onClick={onClose} />
    </div>
  )
}
