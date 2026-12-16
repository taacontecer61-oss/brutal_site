import type { NewsArticle } from '@/types'

type Sources = Pick<NewsArticle, 'image' | 'imageThumb' | 'imageCard' | 'imageHero'>

function distinct(url: string | undefined, full: string) {
  if (!url || url === full) return undefined
  return url
}

/** Escolhe a variante já gerada no servidor. O original só entra se não houver derivado. */
export function responsiveSources(article: Sources, preset: 'card' | 'lead' | 'hero') {
  const full = article.image
  const thumb = distinct(article.imageThumb, full)
  const card = distinct(article.imageCard, full)
  const hero = distinct(article.imageHero, full)

  if (preset === 'hero') {
    const parts = [
      card ? `${card} 960w` : null,
      hero ? `${hero} 1600w` : null,
      !hero ? `${full} 2000w` : null,
    ].filter((part): part is string => Boolean(part))
    return {
      src: hero || card || full,
      srcSet: parts.length > 1 ? parts.join(', ') : undefined,
      sizes: '(max-width: 720px) 100vw, 760px',
    }
  }

  if (preset === 'lead') {
    const parts = [
      thumb ? `${thumb} 400w` : null,
      card ? `${card} 960w` : null,
      !card ? `${full} 1400w` : null,
    ].filter((part): part is string => Boolean(part))
    return {
      src: card || thumb || full,
      srcSet: parts.length > 1 ? parts.join(', ') : undefined,
      sizes: '(max-width: 720px) 100vw, 640px',
    }
  }

  const parts = [
    thumb ? `${thumb} 400w` : null,
    card ? `${card} 960w` : null,
  ].filter((part): part is string => Boolean(part))
  return {
    src: thumb || card || full,
    srcSet: parts.length > 1 ? parts.join(', ') : undefined,
    sizes: '(max-width: 720px) 92vw, 360px',
  }
}
