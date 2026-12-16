import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { Seo } from '@/components/seo/Seo'
import { formatShortDate } from '@/lib/format'
import { PageStatus } from '@/components/common/PageStatus'
import { TrackedImage } from '@/components/media/TrackedImage'
import { LoadingPage } from '@/components/skeleton/Skeleton'
import { usePageView } from '@/lib/analytics'
import { useAsync } from '@/lib/useAsync'
import { getGalleryBySlug } from '@/services/content'
import { NotFoundPage } from './NotFoundPage'
import styles from './GalleryDetailPage.module.css'

export function GalleryDetailPage() {
  const { slug } = useParams()
  const { data, error } = useAsync(
    async () => (slug ? ((await getGalleryBySlug(slug)) ?? null) : null),
    [slug],
  )
  const gallery = data ?? undefined
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    if (active === null) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setActive(null)
      if (active === null || !gallery) return
      if (e.key === 'ArrowRight') {
        setActive((i) => (i === null ? 0 : (i + 1) % gallery.photos.length))
      }
      if (e.key === 'ArrowLeft') {
        setActive((i) =>
          i === null
            ? 0
            : (i - 1 + gallery.photos.length) % gallery.photos.length,
        )
      }
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [active, gallery])

  usePageView('gallery', gallery?.id)

  if (error) return <PageStatus error />
  if (data === undefined) return <LoadingPage label="A carregar a galeria" />
  if (!gallery) return <NotFoundPage />

  const photo = active !== null ? gallery.photos[active] : null

  return (
    <>
      <Seo
        title={gallery.title}
        description={gallery.description}
        path={`/galeria/${gallery.slug}`}
        image={gallery.cover}
      />

      <div className="container page-shell">
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: 'Galeria', to: '/galeria' },
            { label: gallery.title },
          ]}
        />
        <h1 className="page-title">{gallery.title}</h1>
        <p className="page-lead">{gallery.description}</p>
        <p className="meta">
          <time dateTime={gallery.publishedAt}>
            {formatShortDate(gallery.publishedAt)}
          </time>
          <span className="meta__sep" aria-hidden="true" />
          <span>{gallery.photos.length} fotografias</span>
        </p>

        <div className={styles.grid}>
          {gallery.photos.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={styles.thumb}
              onClick={() => setActive(index)}
              aria-label={`Ampliar: ${item.alt}`}
            >
              <TrackedImage src={item.thumbSrc || item.src} alt={item.alt} width={400} height={300} loading="lazy" />
              {item.caption && <span className={styles.caption}>{item.caption}</span>}
            </button>
          ))}
        </div>
      </div>

      {photo && active !== null && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={photo.alt}
        >
          <button
            type="button"
            className={styles.close}
            aria-label="Fechar"
            onClick={() => setActive(null)}
          >
            <X size={24} />
          </button>
          <button
            type="button"
            className={`${styles.navBtn} ${styles.navPrev}`}
            aria-label="Fotografia anterior"
            onClick={() =>
              setActive(
                (active - 1 + gallery.photos.length) % gallery.photos.length,
              )
            }
          >
            <ChevronLeft size={28} />
          </button>
          <figure className={styles.figure}>
            <img src={photo.src} alt={photo.alt} />
            {(photo.caption || photo.alt) && (
              <figcaption>{photo.caption ?? photo.alt}</figcaption>
            )}
          </figure>
          <button
            type="button"
            className={`${styles.navBtn} ${styles.navNext}`}
            aria-label="Fotografia seguinte"
            onClick={() => setActive((active + 1) % gallery.photos.length)}
          >
            <ChevronRight size={28} />
          </button>
        </div>
      )}
    </>
  )
}
