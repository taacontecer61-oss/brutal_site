import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { Pagination } from '@/components/common/Pagination'
import { NewsCard } from '@/components/news/NewsCard'
import { ArticleImage } from '@/components/news/ArticleImage'
import { LiveNewsSidebar } from '@/components/sidebar/LiveNewsSidebar'
import { NewsletterForm } from '@/components/sidebar/NewsletterForm'
import { Seo } from '@/components/seo/Seo'
import { articlePath } from '@/lib/paths'
import { formatShortDate } from '@/lib/format'
import { articleDeck } from '@/lib/articleDeck'
import { getArticleAuthor } from '@/services/content'
import { PageStatus } from '@/components/common/PageStatus'
import {
  DelayedSkeleton,
  SectionError,
  SkeletonFeatured,
  SkeletonLiveList,
  SkeletonNewsList,
  SkeletonText,
} from '@/components/skeleton/Skeleton'
import { useAsync } from '@/lib/useAsync'
import {
  getAllCategories,
  getArticlesByCategory,
  getLiveUpdates,
} from '@/services/content'
import { NotFoundPage } from './NotFoundPage'
import styles from './CategoryPage.module.css'

const PAGE_SIZE = 9

export function CategoryPage() {
  const { pathname } = useLocation()
  const categorySlug = pathname.replace(/^\//, '').split('/')[0]
  const [params] = useSearchParams()
  const page = Number(params.get('page') || '1') || 1

  const categoriesQuery = useAsync(getAllCategories, [categorySlug])
  const category = categoriesQuery.data?.find((item) => item.slug === categorySlug)
  const knownMissing = Boolean(categoriesQuery.data) && !category

  const articlesQuery = useAsync(
    () => getArticlesByCategory(category!.slug, page, PAGE_SIZE),
    [category?.slug ?? '', page],
    { enabled: Boolean(category), keepPrevious: true },
  )
  const liveQuery = useAsync(getLiveUpdates, [])

  if (categoriesQuery.error || articlesQuery.error) return <PageStatus error />
  if (knownMissing) return <NotFoundPage />

  const items = articlesQuery.data?.items ?? []
  const [main, ...rest] = items
  const waitingForCategory = !categoriesQuery.data && categoriesQuery.loading
  const showArticleSkeleton = waitingForCategory || (articlesQuery.loading && !articlesQuery.refreshing)

  return (
    <>
      <Seo
        title={category?.name ?? 'Kwanza News'}
        description={category?.description || 'Portal de notícias Kwanza News.'}
        path={category ? `/${category.slug}` : `/${categorySlug}`}
        jsonLd={
          category
            ? {
                '@context': 'https://schema.org',
                '@type': 'CollectionPage',
                name: category.name,
                description: category.description,
              }
            : undefined
        }
      />

      <div className={`container page-shell ${styles.page}`}>
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            ...(category ? [{ label: category.name }] : []),
          ]}
        />
        <header className={styles.header}>
          {category ? (
            <>
              <h1 className="page-title">{category.name}</h1>
              <p className="page-lead">
                {category.description ||
                  `Notícias de ${category.name} no Kwanza News, com cobertura nacional e internacional.`}
              </p>
            </>
          ) : (
            <DelayedSkeleton pending={waitingForCategory} label="A carregar a categoria">
              <SkeletonText width="14rem" height="2rem" shimmer />
              <div style={{ height: '0.75rem' }} />
              <SkeletonText width="70%" />
            </DelayedSkeleton>
          )}
        </header>

        <div className={styles.layout}>
          <div
            className={styles.main}
            aria-busy={articlesQuery.loading || undefined}
          >
            {showArticleSkeleton ? (
              <DelayedSkeleton pending label="A carregar notícias">
                <>
                  <SkeletonFeatured />
                  <div className={styles.grid} style={{ marginTop: '1.5rem' }}>
                    <SkeletonNewsList count={4} variant="vertical" shimmer />
                  </div>
                </>
              </DelayedSkeleton>
            ) : main ? (
              <>
                <article className={styles.featured}>
                  <Link to={articlePath(main.slug)} className={styles.featuredMedia}>
                    <ArticleImage
                      article={main}
                      preset="lead"
                      alt={main.imageAlt}
                      width={1000}
                      height={560}
                      priority
                    />
                  </Link>
                  <div>
                    <h2 className={styles.featuredTitle}>
                      <Link to={articlePath(main.slug)}>{main.title}</Link>
                    </h2>
                    {articleDeck(main) && <p>{articleDeck(main)}</p>}
                    <p className="meta">
                      <span>{getArticleAuthor(main).name}</span>
                      {main.location && (
                        <>
                          <span className="meta__sep" aria-hidden="true" />
                          <span>{main.location}</span>
                        </>
                      )}
                      <span className="meta__sep" aria-hidden="true" />
                      <time dateTime={main.publishedAt}>{formatShortDate(main.publishedAt)}</time>
                    </p>
                  </div>
                </article>
                <div className={styles.grid}>
                  {rest.map((article) => (
                    <NewsCard key={article.slug} article={article} />
                  ))}
                </div>
                <Pagination
                  page={articlesQuery.data?.page ?? page}
                  totalPages={articlesQuery.data?.totalPages ?? 1}
                />
              </>
            ) : (
              <div className="empty-state">
                Ainda não existem notícias nesta categoria.
              </div>
            )}
          </div>
          <aside className={styles.side}>
            {liveQuery.error ? (
              <SectionError>Não foi possível carregar as notícias em directo.</SectionError>
            ) : null}
            {liveQuery.loading && (
              <DelayedSkeleton pending label="A carregar notícias em directo">
                <SkeletonLiveList />
              </DelayedSkeleton>
            )}
            {liveQuery.data && <LiveNewsSidebar updates={liveQuery.data.slice(0, 5)} />}
            <NewsletterForm />
          </aside>
        </div>
      </div>
    </>
  )
}
