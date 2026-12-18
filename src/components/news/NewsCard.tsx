import { Link } from 'react-router-dom'
import { formatReadingTime, formatShortDate } from '@/lib/format'
import { articleDeck } from '@/lib/articleDeck'
import { categoryLabel } from '@/lib/categoryLabel'
import { articlePath } from '@/lib/paths'
import { getArticleAuthor } from '@/services/content'
import type { NewsArticle } from '@/types'
import { ArticleImage } from './ArticleImage'
import styles from './NewsCard.module.css'

interface Props {
  article: NewsArticle
  variant?: 'vertical' | 'horizontal' | 'compact'
  priority?: boolean
  showAuthor?: boolean
}

export function NewsCard({
  article,
  variant = 'vertical',
  priority = false,
  showAuthor = true,
}: Props) {
  const category = categoryLabel(article.category)
  const author = showAuthor ? getArticleAuthor(article) : null
  const to = articlePath(article.slug)
  const deck = articleDeck(article)

  return (
    <article className={`${styles.card} ${styles[variant]}`}>
      <Link to={to} className={styles.media} tabIndex={-1} aria-hidden="true">
        <ArticleImage article={article} width={640} height={variant === 'vertical' ? 400 : 180} priority={priority} />
      </Link>
      <div className={styles.body}>
        <Link to={`/${article.category}`} className="category-tag">
          {category}
        </Link>
        <h3 className={styles.title}>
          <Link to={to}>{article.title}</Link>
        </h3>
        {variant === 'vertical' && deck && (
          <p className={styles.summary}>{deck}</p>
        )}
        <p className="meta">
          {author && (
            <>
              <span>{author.name}</span>
              <span className="meta__sep" aria-hidden="true" />
            </>
          )}
          <time dateTime={article.publishedAt}>
            {formatShortDate(article.publishedAt)}
          </time>
          <span className="meta__sep" aria-hidden="true" />
          <span>{formatReadingTime(article.readingTimeMinutes)}</span>
        </p>
      </div>
    </article>
  )
}
