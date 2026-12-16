import { Link } from 'react-router-dom'
import { articlePath } from '@/lib/paths'
import { useAsync } from '@/lib/useAsync'
import { getLiveUpdates } from '@/services/content'
import styles from './BreakingTicker.module.css'

export function BreakingTicker() {
  const { data } = useAsync(getLiveUpdates, [])
  const items = (data ?? []).filter((item) => !item.isDemo).slice(0, 6)

  if (!items.length) return null

  return (
    <div className={styles.ticker} role="region" aria-label="Última hora">
      <div className={`container ${styles.inner}`}>
        <Link to="/em-direto" className={styles.label}>
          Última hora
        </Link>
        <ul className={styles.list}>
          {items.map((item) => {
            const to = item.href ?? (item.articleSlug ? articlePath(item.articleSlug) : '/em-direto')
            return (
              <li key={item.id}>
                <Link to={to}>
                  <time dateTime={item.publishedAt}>{item.time}</time>
                  <span>{item.title}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
