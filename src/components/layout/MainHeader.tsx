import { Logo } from '@/components/brand/Logo'
import { AdvertisingBanner } from './AdvertisingBanner'
import styles from './MainHeader.module.css'

export function MainHeader() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Logo />
        <AdvertisingBanner />
      </div>
    </header>
  )
}
