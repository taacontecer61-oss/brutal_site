import { categoryMap } from '@/data/categories'
import type { Category } from '@/types'

function humanizeSlug(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

/** Nome visível de uma categoria, incluindo slugs criados no painel. */
export function categoryLabel(slug: string | undefined, fallback = 'Notícias'): string {
  if (!slug) return fallback
  const mapped = categoryMap[slug]?.name
  if (mapped) return mapped
  if (fallback !== 'Notícias') return fallback
  return humanizeSlug(slug)
}

/** Angola primeiro, para a edição nacional ficar à cabeça da navegação. */
export function orderEditorialCategories(categories: Category[]): Category[] {
  return [...categories].sort((a, b) => {
    if (a.slug === 'angola' && b.slug !== 'angola') return -1
    if (b.slug === 'angola' && a.slug !== 'angola') return 1
    return 0
  })
}
