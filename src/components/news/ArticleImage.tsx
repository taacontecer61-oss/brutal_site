import { responsiveSources } from '@/lib/responsiveImage'
import type { NewsArticle } from '@/types'
import { TrackedImage } from '@/components/media/TrackedImage'

interface Props {
  article: Pick<NewsArticle, 'image' | 'imageThumb' | 'imageCard' | 'imageHero' | 'imageAlt'>
  preset?: 'card' | 'lead' | 'hero'
  width: number
  height: number
  alt?: string
  priority?: boolean
  className?: string
}

export function ArticleImage({
  article,
  preset = 'card',
  width,
  height,
  alt = '',
  priority = false,
  className,
}: Props) {
  const source = responsiveSources(article, preset)
  return (
    <TrackedImage
      className={className}
      src={source.src}
      srcSet={source.srcSet}
      sizes={source.sizes}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
    />
  )
}
