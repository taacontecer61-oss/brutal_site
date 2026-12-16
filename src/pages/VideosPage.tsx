import { Link } from 'react-router-dom'
import { Play } from 'lucide-react'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { Seo } from '@/components/seo/Seo'
import { categoryLabel } from '@/lib/categoryLabel'
import { formatShortDate } from '@/lib/format'
import { PageStatus } from '@/components/common/PageStatus'
import { TrackedImage } from '@/components/media/TrackedImage'
import { DelayedSkeleton, SkeletonMediaGrid } from '@/components/skeleton/Skeleton'
import { useAsync } from '@/lib/useAsync'
import { useIsDemo } from '@/lib/useContentMode'
import { getAllVideos } from '@/services/content'
import styles from './VideosPage.module.css'

export function VideosPage() {
  const { data: videos, error } = useAsync(getAllVideos, [])
  const isDemo = useIsDemo()

  if (error) return <PageStatus error />

  return (
    <>
      <Seo
        title="Vídeos"
        description="Conteúdos audiovisuais do portal Kwanza News."
        path="/videos"
      />

      <div className="container page-shell">
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: 'Vídeos' },
          ]}
        />
        <h1 className="page-title">Vídeos</h1>
        <p className="page-lead">
          {isDemo
            ? 'Reportagens e conteúdos audiovisuais. A ligação à redacção está temporariamente indisponível.'
            : 'Reportagens e conteúdos audiovisuais de Angola e do mundo.'}
        </p>

        {!videos && (
          <DelayedSkeleton pending label="A carregar vídeos">
            <SkeletonMediaGrid count={4} />
          </DelayedSkeleton>
        )}

        {videos && videos.length === 0 && (
          <div className="empty-state">Ainda não existem vídeos publicados.</div>
        )}

        {videos && videos.length > 0 && <div className={styles.grid}>
          {videos.map((video) => (
            <article key={video.slug} className={styles.card}>
              <Link to={`/videos/${video.slug}`} className={styles.thumb}>
                <TrackedImage
                  src={video.thumbnail}
                  alt={video.title}
                  width={640}
                  height={360}
                  loading="lazy"
                />
                <span className={styles.play} aria-hidden="true">
                  <Play size={22} fill="currentColor" />
                </span>
                <span className={styles.duration}>{video.duration}</span>
              </Link>
              <p className="category-tag">{categoryLabel(video.category)}</p>
              <h2 className={styles.title}>
                <Link to={`/videos/${video.slug}`}>{video.title}</Link>
              </h2>
              <p className="meta">
                <time dateTime={video.publishedAt}>
                  {formatShortDate(video.publishedAt)}
                </time>
              </p>
            </article>
          ))}
        </div>}
      </div>
    </>
  )
}
