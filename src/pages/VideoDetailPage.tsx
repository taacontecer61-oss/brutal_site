import { Link, useParams } from 'react-router-dom'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { Seo } from '@/components/seo/Seo'
import { categoryLabel } from '@/lib/categoryLabel'
import { formatShortDate } from '@/lib/format'
import { PageStatus } from '@/components/common/PageStatus'
import { LoadingPage } from '@/components/skeleton/Skeleton'
import { usePageView } from '@/lib/analytics'
import { useAsync } from '@/lib/useAsync'
import { getAllVideos, getVideoBySlug } from '@/services/content'
import { safeSrc } from '@/lib/safeUrl'
import { NotFoundPage } from './NotFoundPage'
import styles from './VideoDetailPage.module.css'

export function VideoDetailPage() {
  const { slug } = useParams()
  const { data, error } = useAsync(async () => {
    if (!slug) return null
    const video = await getVideoBySlug(slug)
    if (!video) return null
    const related = (await getAllVideos())
      .filter((v) => v.slug !== video.slug)
      .slice(0, 3)
    return { video, related }
  }, [slug])

  usePageView('video', data?.video.id)

  if (error) return <PageStatus error />
  if (data === undefined) return <LoadingPage label="A carregar o vídeo" />
  if (data === null) return <NotFoundPage />

  const { video, related } = data

  return (
    <>
      <Seo
        title={video.title}
        description={video.description}
        path={`/videos/${video.slug}`}
        image={video.thumbnail}
      />

      <div className="container page-shell">
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: 'Vídeos', to: '/videos' },
            { label: video.title },
          ]}
        />

        <div className={styles.player}>
          {safeSrc(video.sourceUrl) ? (
            <video controls poster={video.thumbnail} src={safeSrc(video.sourceUrl)!}>
              O seu navegador não suporta a reprodução de vídeo.
            </video>
          ) : (
            <div className={styles.unavailable}>
              <img src={video.thumbnail} alt="" />
              <p>
                Fonte de vídeo indisponível.
                <br />
                Duração prevista: {video.duration}
              </p>
            </div>
          )}
        </div>

        <p className="category-tag">{categoryLabel(video.category)}</p>
        <h1 className={styles.title}>{video.title}</h1>
        <p className="meta">
          <time dateTime={video.publishedAt}>{formatShortDate(video.publishedAt)}</time>
          <span className="meta__sep" aria-hidden="true" />
          <span>{video.duration}</span>
        </p>
        <p className={styles.description}>{video.description}</p>

        {related.length > 0 && (
          <section className={styles.related}>
            <h2>Vídeos relacionados</h2>
            <ul>
              {related.map((item) => (
                <li key={item.slug}>
                  <Link to={`/videos/${item.slug}`}>{item.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}
