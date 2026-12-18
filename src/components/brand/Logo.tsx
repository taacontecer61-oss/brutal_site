import { Link } from 'react-router-dom'
import styles from './Logo.module.css'

interface LogoProps {
  variant?: 'default' | 'light'
  to?: string
}

export function Logo({ variant = 'default', to = '/' }: LogoProps) {
  return (
    <Link
      to={to}
      className={`${styles.logo} ${variant === 'light' ? styles.light : ''}`}
      aria-label="Kwanza News — página inicial"
    >
      <span className={styles.mark} aria-hidden="true">
        K
      </span>
      <span className={styles.text}>
        <span className={styles.name}>KWANZA NEWS</span>
        <span className={styles.tagline}>Notícias nacionais e internacionais</span>
      </span>
    </Link>
  )
}
