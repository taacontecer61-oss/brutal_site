import { Link } from 'react-router-dom'
import { SectionHeading } from '@/components/common/SectionHeading'
import { TrackedImage } from '@/components/media/TrackedImage'
import type { PhotoGallery } from '@/types'
import styles from './PhotoGallerySection.module.css'

interface Props {
  gallery: PhotoGallery
}

export function PhotoGallerySection({ gallery }: Props) {
  const preview = gallery.photos.slice(0, 4)

  return (
    <section className={styles.section} aria-labelledby="gallery-heading">
      <SectionHeading title="Galeria de fotos" to="/galeria" as="h2" />
      <Link to={`/galeria/${gallery.slug}`} className={styles.link}>
        <div className={styles.grid}>
          {preview.map((photo) => (
            <TrackedImage
              key={photo.id}
              src={photo.thumbSrc || photo.src}
              alt={photo.alt}
              width={320}
              height={320}
              loading="lazy"
            />
          ))}
        </div>
        <h3 className={styles.title}>{gallery.title}</h3>
      </Link>
    </section>
  )
}
