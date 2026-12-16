import { Link } from 'react-router-dom'
import { SectionHeading } from '@/components/common/SectionHeading'
import { categoryMap } from '@/data/categories'
import { articleDeck } from '@/lib/articleDeck'
import { categoryLabel } from '@/lib/categoryLabel'
import { formatShortDate } from '@/lib/format'
import { articlePath } from '@/lib/paths'
import { getArticleAuthor } from '@/services/content'
import type { CategorySlug, NewsArticle } from '@/types'
import { ArticleImage } from './ArticleImage'
import { NewsCard } from './NewsCard'
import styles from './CategoryNewsSection.module.css'

export type CategorySectionLayout =
  | 'split'
  | 'stack'
  | 'spotlight'
  | 'mosaic'
  | 'pulse'
  | 'cinema'
  | 'deck'
  | 'wire'

interface Props {
  category: CategorySlug
  articles: NewsArticle[]
  layout?: CategorySectionLayout
}

function MainStory({
  article,
  className,
  mediaClassName,
  titleClassName,
}: {
  article: NewsArticle
  className?: string
  mediaClassName?: string
  titleClassName?: string
}) {
  return (
    <article className={className ?? styles.main}>
      <Link
        to={articlePath(article.slug)}
        className={mediaClassName ?? styles.mainMedia}
        tabIndex={-1}
      >
        <ArticleImage article={article} preset="lead" width={800} height={500} />
      </Link>
      <div className={styles.mainBody}>
        <h3 className={titleClassName ?? styles.mainTitle}>
          <Link to={articlePath(article.slug)}>{article.title}</Link>
        </h3>
        {articleDeck(article) && <p className={styles.summary}>{articleDeck(article)}</p>}
        <p className="meta">
          <span>{getArticleAuthor(article).name}</span>
          <span className="meta__sep" aria-hidden="true" />
          <time dateTime={article.publishedAt}>{formatShortDate(article.publishedAt)}</time>
        </p>
      </div>
    </article>
  )
}

function TextLead({ article, index }: { article: NewsArticle; index?: number }) {
  return (
    <article className={styles.textLead}>
      {typeof index === 'number' && (
        <span className={styles.textLeadIndex} aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
      )}
      <div className={styles.textLeadBody}>
        <h3 className={styles.textLeadTitle}>
          <Link to={articlePath(article.slug)}>{article.title}</Link>
        </h3>
        <p className="meta">
          <span>{getArticleAuthor(article).name}</span>
          <span className="meta__sep" aria-hidden="true" />
          <time dateTime={article.publishedAt}>{formatShortDate(article.publishedAt)}</time>
        </p>
      </div>
    </article>
  )
}

function OverlayCard({ article }: { article: NewsArticle }) {
  return (
    <article className={styles.overlayCard}>
      <Link to={articlePath(article.slug)} className={styles.overlayMedia} tabIndex={-1}>
        <ArticleImage article={article} preset="lead" width={640} height={400} />
      </Link>
      <div className={styles.overlayBody}>
        <h3 className={styles.overlayTitle}>
          <Link to={articlePath(article.slug)}>{article.title}</Link>
        </h3>
        <p className="meta">
          <time dateTime={article.publishedAt}>{formatShortDate(article.publishedAt)}</time>
        </p>
      </div>
    </article>
  )
}

export function CategoryNewsSection({
  category,
  articles,
  layout = 'split',
}: Props) {
  if (!articles.length) return null

  const meta = categoryMap[category] ?? {
    slug: category,
    name: categoryLabel(category, category),
    description: '',
  }
  const [main, ...rest] = articles
  const headingId = `cat-${category}`
  const solo = rest.length === 0 ? styles.solo : ''

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <SectionHeading
        id={headingId}
        title={meta.name}
        to={`/${category}`}
        as="h2"
      />

      {layout === 'split' && (
        <div className={`${styles.split} ${solo}`}>
          <MainStory article={main} />
          <div className={styles.side}>
            {rest.slice(0, 3).map((article) => (
              <NewsCard key={article.slug} article={article} variant="compact" />
            ))}
          </div>
        </div>
      )}

      {layout === 'stack' && (
        <div className={`${styles.stack} ${solo}`}>
          <MainStory article={main} />
          <div className={styles.side}>
            {rest.slice(0, 2).map((article) => (
              <NewsCard key={article.slug} article={article} variant="compact" />
            ))}
          </div>
        </div>
      )}

      {layout === 'spotlight' && (
        <div className={`${styles.spotlight} ${solo}`}>
          <article className={styles.spotlightMain}>
            <Link
              to={articlePath(main.slug)}
              className={styles.spotlightMedia}
              tabIndex={-1}
            >
              <ArticleImage article={main} preset="lead" width={900} height={520} />
            </Link>
            <div className={styles.spotlightBody}>
              <h3 className={styles.spotlightTitle}>
                <Link to={articlePath(main.slug)}>{main.title}</Link>
              </h3>
              {articleDeck(main) && <p className={styles.summary}>{articleDeck(main)}</p>}
              <p className="meta">
                <span>{getArticleAuthor(main).name}</span>
                <span className="meta__sep" aria-hidden="true" />
                <time dateTime={main.publishedAt}>{formatShortDate(main.publishedAt)}</time>
              </p>
            </div>
          </article>
          <div className={styles.spotlightRow}>
            {rest.slice(0, 3).map((article) => (
              <NewsCard key={article.slug} article={article} variant="vertical" />
            ))}
          </div>
        </div>
      )}

      {layout === 'mosaic' && (
        <div className={`${styles.mosaic} ${solo}`}>
          <div className={styles.mosaicLead}>
            <MainStory
              article={main}
              titleClassName={styles.mosaicLeadTitle}
              mediaClassName={styles.mosaicLeadMedia}
            />
          </div>
          <div className={styles.mosaicSide}>
            {rest.slice(0, 3).map((article) => (
              <NewsCard key={article.slug} article={article} variant="horizontal" />
            ))}
          </div>
        </div>
      )}

      {layout === 'pulse' && (
        <div className={`${styles.pulse} ${solo}`}>
          <OverlayCard article={main} />
          <div className={styles.pulseSide}>
            {rest.slice(0, 3).map((article, i) => (
              <TextLead key={article.slug} article={article} index={i} />
            ))}
          </div>
        </div>
      )}

      {layout === 'cinema' && (
        <div className={styles.cinema}>
          {articles.slice(0, 3).map((article) => (
            <OverlayCard key={article.slug} article={article} />
          ))}
        </div>
      )}

      {layout === 'deck' && (
        <div className={`${styles.deck} ${solo}`}>
          <article className={styles.deckLead}>
            <Link to={articlePath(main.slug)} className={styles.deckMedia} tabIndex={-1}>
              <ArticleImage article={main} preset="lead" width={700} height={900} />
            </Link>
            <div className={styles.deckLeadBody}>
              <h3 className={styles.deckLeadTitle}>
                <Link to={articlePath(main.slug)}>{main.title}</Link>
              </h3>
              {articleDeck(main) && <p className={styles.summary}>{articleDeck(main)}</p>}
              <p className="meta">
                <span>{getArticleAuthor(main).name}</span>
                <span className="meta__sep" aria-hidden="true" />
                <time dateTime={main.publishedAt}>{formatShortDate(main.publishedAt)}</time>
              </p>
            </div>
          </article>
          <div className={styles.deckSide}>
            {rest.slice(0, 3).map((article) => (
              <NewsCard key={article.slug} article={article} variant="horizontal" />
            ))}
          </div>
        </div>
      )}

      {layout === 'wire' && (
        <div className={`${styles.wire} ${solo}`}>
          <MainStory article={main} className={styles.wireMain} />
          <div className={styles.wireList}>
            {rest.slice(0, 3).map((article, i) => (
              <TextLead key={article.slug} article={article} index={i} />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
