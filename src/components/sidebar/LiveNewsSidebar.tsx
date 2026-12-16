import { Link } from 'react-router-dom'
import { SectionHeading } from '@/components/common/SectionHeading'
import { articlePath } from '@/lib/paths'
import type { LiveUpdate } from '@/types'
import styles from './LiveNewsSidebar.module.css'

interface Props {
  updates: LiveUpdate[]
}

export function LiveNewsSidebar({ updates }: Props) {
  return (
    <section className={styles.box} aria-labelledby="live-news-heading">
      <SectionHeading title="Em directo" to="/em-direto" linkLabel="Ver coberturas →" as="h2" />
      {updates.some((u) => u.isDemo) && (
        <p className={styles.note}>Actualizações de demonstração — sem ligação em tempo real.</p>
      )}
      {updates.length === 0 && (
        <p className={styles.note}>
          Sem coberturas em directo de momento.
        </p>
      )}
      <ul className={styles.list}>
        {updates.map((item) => (
          <li key={item.id}>
            <time dateTime={item.publishedAt}>{item.time}</time>
            {item.href ? (
              <Link to={item.href}>{item.title}</Link>
            ) : item.articleSlug ? (
              <Link to={articlePath(item.articleSlug)}>{item.title}</Link>
            ) : (
              <span>{item.title}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
