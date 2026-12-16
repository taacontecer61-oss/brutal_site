import { Link } from 'react-router-dom'
import { AD_BANNER } from '@/data/site'
import styles from './AdvertisingBanner.module.css'

export function AdvertisingBanner() {
  return (
    <Link to="/publicidade" className={styles.banner} aria-label="Espaço publicitário. Saiba como anunciar">
      <span className={styles.kicker}>Publicidade</span>
      <img
        src={AD_BANNER.image}
        alt=""
        className={styles.image}
        width={900}
        height={90}
        loading="lazy"
        decoding="async"
      />
      <span className={styles.overlay}>
        <span className={styles.headline}>{AD_BANNER.headline}</span>
      </span>
    </Link>
  )
}
