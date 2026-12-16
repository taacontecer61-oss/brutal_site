import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ArticleImage } from '@/components/news/ArticleImage'
import { formatReadingTime, formatShortDate } from '@/lib/format'
import { articleDeck } from '@/lib/articleDeck'
import { categoryLabel } from '@/lib/categoryLabel'
import { articlePath } from '@/lib/paths'
import { getArticleAuthor } from '@/services/content'
import type { NewsArticle } from '@/types'
import styles from './FeaturedNewsCarousel.module.css'

interface Props {
  articles: NewsArticle[]
}

export function FeaturedNewsCarousel({ articles }: Props) {
  const [index, setIndex] = useState(0)
  const total = articles.length

  const go = useCallback(
    (dir: -1 | 1) => {
      if (!total) return
      setIndex((i) => (i + dir + total) % total)
    },
    [total],
  )

  if (!articles.length) return null

  const article = articles[index]
  const author = getArticleAuthor(article)
  const category = categoryLabel(article.category)
  const deck = articleDeck(article)

  return (
    <section
      className={styles.carousel}
      aria-roledescription="carrossel"
      aria-label="Notícia em destaque"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault()
          go(-1)
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          go(1)
        }
      }}
    >
      <div className={styles.slide} key={article.slug}>
        <ArticleImage
          article={article}
          preset="hero"
          alt={article.imageAlt}
          className={styles.image}
          width={1200}
          height={680}
          priority
        />
        <div className={styles.overlay}>
          <div className={styles.content}>
            <Link to={`/${article.category}`} className={styles.tag}>
              {category}
            </Link>
            <h1 className={styles.title}>
              <Link to={articlePath(article.slug)}>{article.title}</Link>
            </h1>
            {deck && <p className={styles.summary}>{deck}</p>}
            <p className={styles.meta}>
              <span>{author.name}</span>
              {article.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{article.location}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <time dateTime={article.publishedAt}>
                {formatShortDate(article.publishedAt)}
              </time>
              <span aria-hidden="true">·</span>
              <span>{formatReadingTime(article.readingTimeMinutes)}</span>
            </p>
            <Link to={articlePath(article.slug)} className={`btn btn--primary ${styles.cta}`}>
              Ler mais →
            </Link>
          </div>
        </div>
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            className={`${styles.arrow} ${styles.prev}`}
            aria-label="Notícia anterior"
            onClick={() => go(-1)}
          >
            <ChevronLeft size={28} />
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.next}`}
            aria-label="Notícia seguinte"
            onClick={() => go(1)}
          >
            <ChevronRight size={28} />
          </button>
          <div className={styles.dots} role="tablist" aria-label="Posição do carrossel">
            {articles.map((a, i) => (
              <button
                key={a.slug}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Ir para destaque ${i + 1}`}
                className={i === index ? styles.dotActive : styles.dot}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
