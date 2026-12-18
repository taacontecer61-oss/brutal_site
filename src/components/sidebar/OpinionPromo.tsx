import { Link } from 'react-router-dom'
import { apiGet, mediaUrl } from '@/lib/api'
import { useAsync } from '@/lib/useAsync'
import styles from './OpinionPromo.module.css'

interface OpinionPromoResponse {
  imageUrl: string | null
  alt: string
}

export function OpinionPromo() {
  const { data } = useAsync(
    () => apiGet<OpinionPromoResponse>('/api/public/opinion-promo'),
    [],
  )
  const src = mediaUrl(data?.imageUrl)
  if (!src) return null

  return (
    <Link to="/opiniao" className={styles.link}>
      <img src={src} alt={data?.alt || 'Opiniões'} />
    </Link>
  )
}
