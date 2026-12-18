import { Link } from 'react-router-dom'
import { Play } from 'lucide-react'
import { SectionHeading } from '@/components/common/SectionHeading'
import { TrackedImage } from '@/components/media/TrackedImage'
import type { VideoItem } from '@/types'
import styles from './VideoSection.module.css'

interface Props {
  video: VideoItem
}

export function VideoSection({ video }: Props) {
  return (
    <section className={styles.section} aria-labelledby="videos-heading">
      <SectionHeading title="Vídeos" to="/videos" as="h2" />
      <Link to={`/videos/${video.slug}`} className={styles.card}>
        <div className={styles.thumb}>
          <TrackedImage
            src={video.thumbnail}
            alt={video.title}
            width={800}
            height={450}
            loading="lazy"
          />
          <span className={styles.play} aria-hidden="true">
            <Play size={28} fill="currentColor" />
          </span>
          <span className={styles.duration}>{video.duration}</span>
        </div>
        <h3 className={styles.title}>{video.title}</h3>
      </Link>
    </section>
  )
}
