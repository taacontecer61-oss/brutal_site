import { Link } from 'react-router-dom'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { Seo } from '@/components/seo/Seo'
import { formatShortDate } from '@/lib/format'
import { PageStatus } from '@/components/common/PageStatus'
import { TrackedImage } from '@/components/media/TrackedImage'
import { DelayedSkeleton, SkeletonMediaGrid } from '@/components/skeleton/Skeleton'
import { useAsync } from '@/lib/useAsync'
import { useIsDemo } from '@/lib/useContentMode'
import { getAllGalleries } from '@/services/content'
import styles from './GalleriesPage.module.css'

export function GalleriesPage() {
  const { data: galleries, error } = useAsync(getAllGalleries, [])
  const isDemo = useIsDemo()

  if (error) return <PageStatus error />

  return (
    <>
      <Seo
        title="Galeria de fotografias"
        description="Galerias fotográficas do portal Kwanza News."
        path="/galeria"
      />

      <div className="container page-shell">
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: 'Galeria' },
          ]}
        />
        <h1 className="page-title">Galeria de fotografias</h1>
        <p className="page-lead">
          {isDemo
            ? 'Colecções fotográficas. A ligação à redacção está temporariamente indisponível.'
            : 'Colecções fotográficas do Kwanza News, de Angola e do mundo.'}
        </p>

        {!galleries && (
          <DelayedSkeleton pending label="A carregar galerias">
            <SkeletonMediaGrid count={4} wide />
          </DelayedSkeleton>
        )}

        {galleries && galleries.length === 0 && (
          <div className="empty-state">Ainda não existem galerias publicadas.</div>
        )}

        {galleries && galleries.length > 0 && <div className={styles.grid}>
          {galleries.map((gallery) => (
            <article key={gallery.slug} className={styles.card}>
              <Link to={`/galeria/${gallery.slug}`} className={styles.cover}>
                <TrackedImage
                  src={gallery.cover}
                  alt={gallery.title}
                  width={640}
                  height={400}
                  loading="lazy"
                />
              </Link>
              <h2>
                <Link to={`/galeria/${gallery.slug}`}>{gallery.title}</Link>
              </h2>
              <p className={styles.desc}>{gallery.description}</p>
              <p className="meta">
                <time dateTime={gallery.publishedAt}>
                  {formatShortDate(gallery.publishedAt)}
                </time>
                {gallery.photoCount != null && (
                  <>
                    <span className="meta__sep" aria-hidden="true" />
                    <span>{gallery.photoCount} fotografias</span>
                  </>
                )}
              </p>
            </article>
          ))}
        </div>}
      </div>
    </>
  )
}
