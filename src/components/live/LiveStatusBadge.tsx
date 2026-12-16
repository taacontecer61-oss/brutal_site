import type { LiveCoverageStatus } from '@/types'
import styles from './LiveStatusBadge.module.css'

const LABELS: Record<LiveCoverageStatus, string> = {
  live: 'Em directo',
  paused: 'Em pausa',
  scheduled: 'Agendado',
  ended: 'Encerrado',
}

export function LiveStatusBadge({ status }: { status: LiveCoverageStatus }) {
  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      {status === 'live' && <span className={styles.dot} aria-hidden="true" />}
      {LABELS[status]}
    </span>
  )
}
