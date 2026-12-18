import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatEditionDate } from '@/lib/format'
import styles from './UtilityBar.module.css'

export function UtilityBar() {
  const [now, setNow] = useState(() => new Date())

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
          <Link to="/arquivo">Arquivo</Link>
          <a href="/api/public/rss.xml">RSS</a>
        </nav>
      </div>
    </div>
  )
}
