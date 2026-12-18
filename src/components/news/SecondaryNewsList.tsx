import { SectionHeading } from '@/components/common/SectionHeading'
import type { NewsArticle } from '@/types'
import { NewsCard } from './NewsCard'
import styles from './SecondaryNewsList.module.css'

interface Props {
  articles: NewsArticle[]
}

const SECONDARY_NEWS_LIMIT = 3

export function SecondaryNewsList({ articles }: Props) {
  const visible = articles.slice(0, SECONDARY_NEWS_LIMIT)

  return (
    <div className={styles.wrap}>
      <SectionHeading title="Últimas" to="/arquivo" as="h2" />
      <div className={styles.list} aria-label="Últimas notícias">
        {visible.map((article) => (
          <NewsCard key={article.slug} article={article} variant="horizontal" showAuthor={false} />
        ))}
      </div>
    </div>
  )
}
