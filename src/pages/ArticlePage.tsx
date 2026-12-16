import { Link, useParams } from 'react-router-dom'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { ArticleImage } from '@/components/news/ArticleImage'
import { NewsCard } from '@/components/news/NewsCard'
import { ShareArticle } from '@/components/article/ShareArticle'
import { ReadingProgress } from '@/components/article/ReadingProgress'
import { Seo } from '@/components/seo/Seo'
import { categoryLabel } from '@/lib/categoryLabel'
import { siteConfig } from '@/data/site'
import { absoluteUrl } from '@/lib/absoluteUrl'
import { formatDateTime, formatReadingTime } from '@/lib/format'
import { articlePath } from '@/lib/paths'
import { PageStatus } from '@/components/common/PageStatus'
import { TrackedImage } from '@/components/media/TrackedImage'
import {
  DelayedSkeleton,
  LoadingPage,
  SectionError,
  SkeletonNewsList,
} from '@/components/skeleton/Skeleton'
import { usePageView } from '@/lib/analytics'
import { useAsync } from '@/lib/useAsync'
import {
  getAdjacentArticles,
  getArticleAuthor,
  getArticleBySlug,
  getRelatedArticles,
} from '@/services/content'
import { NotFoundPage } from './NotFoundPage'
import styles from './ArticlePage.module.css'

export function ArticlePage() {
  const { slug } = useParams()
  const articleQuery = useAsync(async () => {
    if (!slug) return null
    return (await getArticleBySlug(slug)) ?? null
  }, [slug])
  const article = articleQuery.data ?? undefined
  const ready = Boolean(article)

  const relatedQuery = useAsync(() => getRelatedArticles(article!, 3), [article?.slug ?? ''], {
    enabled: ready,
  })
  const adjacentQuery = useAsync(() => getAdjacentArticles(article!), [article?.slug ?? ''], {
    enabled: ready,
  })

  // Uma visualização por montagem (deduplicada por sessionStorage); demo não tem id.
  usePageView('article', article?.id)

  if (articleQuery.error) return <PageStatus error />
  if (articleQuery.loading || articleQuery.data === undefined) {
    return <LoadingPage label="A carregar a notícia" />
  }
  if (!article) return <NotFoundPage />
  const author = getArticleAuthor(article)
  const categoryName = categoryLabel(article.category)
  const { prev, next } = adjacentQuery.data ?? {}
  const related = relatedQuery.data
  const path = articlePath(article.slug)
  const url = `${siteConfig.baseUrl}${path}`

  return (
    <>
      <Seo
        title={article.seo.title}
        description={article.seo.description}
        path={path}
        image={article.image}
        imageAlt={article.imageAlt}
        type="article"
        noindex={article.seo.noindex}
        publishedTime={article.publishedAt}
        modifiedTime={article.updatedAt}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: article.title,
            description: article.seo.description,
            image: [absoluteUrl(article.imageHero || article.image)],
            inLanguage: 'pt-AO',
            datePublished: article.publishedAt,
            dateModified: article.updatedAt ?? article.publishedAt,
            author: {
              '@type': 'Person',
              name: author.name,
            },
            contentLocation: article.location
              ? { '@type': 'Place', name: article.location }
              : undefined,
            publisher: {
              '@type': 'NewsMediaOrganization',
              name: siteConfig.name,
              logo: {
                '@type': 'ImageObject',
                url: `${siteConfig.baseUrl}/og-default.svg`,
              },
            },
            mainEntityOfPage: url,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Início',
                item: siteConfig.baseUrl,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: categoryName,
                item: `${siteConfig.baseUrl}/${article.category}`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: article.title,
                item: url,
              },
            ],
          },
        ]}
      />
      <ReadingProgress />

      <article className={`container page-shell ${styles.page}`}>
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: categoryName, to: `/${article.category}` },
            { label: article.title },
          ]}
        />

        <div className={styles.layout}>
          <div className={styles.main}>
            {article.isDemo && (
              <p className="demo-banner">
                Conteúdo de demonstração do frontend. Não constitui reportagem factual verificada.
              </p>
            )}

            <Link to={`/${article.category}`} className="category-tag">
              {categoryName}
            </Link>
            <h1 className={styles.title}>{article.title}</h1>
            {article.subtitle && <p className={styles.subtitle}>{article.subtitle}</p>}

            <div className={styles.byline}>
              <span className={styles.authorLink}>
                {author.name}
                {author.role ? ` · ${author.role}` : ''}
              </span>
              {article.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className={styles.location}>{article.location}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <time dateTime={article.publishedAt}>
                {formatDateTime(article.publishedAt)}
              </time>
              {article.updatedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Actualizado {formatDateTime(article.updatedAt)}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{formatReadingTime(article.readingTimeMinutes)} de leitura</span>
            </div>

            <figure className={styles.hero}>
              <ArticleImage
                article={article}
                preset="hero"
                alt={article.imageAlt}
                width={1200}
                height={675}
                priority
              />
              {article.imageCaption && (
                <figcaption>{article.imageCaption}</figcaption>
              )}
            </figure>

            <ShareArticle title={article.title} url={url} />

            <div
              className={styles.body}
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            {article.gallery && article.gallery.length > 0 && (
              <section className={styles.gallery} aria-label="Galeria do artigo">
                <h2>Galeria</h2>
                <ul className={styles.galleryGrid}>
                  {article.gallery.map((item) => (
                    <li key={item.id}>
                      <figure>
                        <a href={item.url} target="_blank" rel="noopener noreferrer">
                          <TrackedImage
                            src={item.thumbUrl}
                            alt={item.alt || article.title}
                            width={400}
                            height={300}
                            loading="lazy"
                          />
                        </a>
                        {(item.caption || item.credit) && (
                          <figcaption>
                            {item.caption}
                            {item.caption && item.credit ? ' ' : ''}
                            {item.credit && <span>({item.credit})</span>}
                          </figcaption>
                        )}
                      </figure>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {(article.credits || (article.sources && article.sources.length > 0)) && (
              <aside className={styles.meta} aria-label="Créditos e fontes">
                {article.credits && (
                  <p>
                    <strong>Créditos:</strong> {article.credits}
                  </p>
                )}
                {article.sources && article.sources.length > 0 && (
                  <div>
                    <strong>Fontes:</strong>
                    <ul>
                      {article.sources.map((source) => (
                        <li key={source}>
                          {/^https?:\/\//i.test(source) ? (
                            <a href={source} target="_blank" rel="noopener noreferrer nofollow">
                              {source}
                            </a>
                          ) : (
                            source
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </aside>
            )}

            {article.tags && article.tags.length > 0 && (
              <ul className={styles.tags} aria-label="Temas">
                {article.tags.map((tag) => (
                  <li key={tag}>
                    <Link to={`/pesquisa?q=${encodeURIComponent(tag)}`}>{tag}</Link>
                  </li>
                ))}
              </ul>
            )}

            <ShareArticle title={article.title} url={url} />

            {!adjacentQuery.loading && !adjacentQuery.error && (
              <nav className={styles.adjacent} aria-label="Navegação entre notícias">
                {prev ? (
                  <Link to={articlePath(prev.slug)} className={styles.adjLink}>
                    <span>Anterior</span>
                    <strong>{prev.title}</strong>
                  </Link>
                ) : (
                  <span />
                )}
                {next ? (
                  <Link to={articlePath(next.slug)} className={`${styles.adjLink} ${styles.adjNext}`}>
                    <span>Seguinte</span>
                    <strong>{next.title}</strong>
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            )}

            {relatedQuery.error ? (
              <SectionError>Não foi possível carregar as notícias relacionadas.</SectionError>
            ) : null}
            {relatedQuery.loading && (
              <DelayedSkeleton pending label="A carregar notícias relacionadas">
                <div className={styles.relatedGrid}>
                  <SkeletonNewsList count={3} variant="vertical" shimmer />
                </div>
              </DelayedSkeleton>
            )}
            {related && related.length > 0 && (
              <section className={styles.related}>
                <h2>Notícias relacionadas</h2>
                <div className={styles.relatedGrid}>
                  {related.map((item) => (
                    <NewsCard key={item.slug} article={item} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </article>
    </>
  )
}
