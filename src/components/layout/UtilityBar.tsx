import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatEditionDate } from '@/lib/format'
import { useAsync } from '@/lib/useAsync'
import { getLiveCoverages } from '@/services/content'
import styles from './UtilityBar.module.css'

export function UtilityBar() {
  const [now, setNow] = useState(() => new Date())
  const live = useAsync(getLiveCoverages, [])
  const hasLive = Boolean(live.data?.some((item) => item.status === 'live' || item.status === 'paused'))

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className={styles.bar}>
      <div className={`container ${styles.inner}`}>
        <p className={styles.date}>
          <time dateTime={now.toISOString()}>{formatEditionDate(now)}</time>
          <span className={styles.place}>Luanda</span>
        </p>
        <nav className={styles.editions} aria-label="Edições">
          <Link to="/angola">Nacional</Link>
          <Link to="/internacional">Internacional</Link>
          <Link to="/em-direto" className={hasLive ? styles.live : undefined}>
            {hasLive && <span className={styles.pulse} aria-hidden="true" />}
            Em directo
          </Link>
          <Link to="/arquivo">Arquivo</Link>
          <a href="/api/public/rss.xml">RSS</a>
        </nav>
      </div>
    </div>
  )
}
