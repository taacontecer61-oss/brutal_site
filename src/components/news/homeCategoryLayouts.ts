import type { CategorySectionLayout } from './CategoryNewsSection'

/** Todos os estilos editoriais disponíveis na homepage. */
export const HOME_CATEGORY_LAYOUTS: CategorySectionLayout[] = [
  'split',
  'stack',
  'spotlight',
  'mosaic',
  'pulse',
  'cinema',
  'deck',
  'wire',
]

/** Layouts preferenciais das categorias base (preservam a identidade actual). */
export const PREFERRED_CATEGORY_LAYOUTS: Record<string, CategorySectionLayout> = {
  politica: 'split',
  economia: 'stack',
  sociedade: 'spotlight',
  internacional: 'mosaic',
  desporto: 'pulse',
  cultura: 'cinema',
  entretenimento: 'deck',
  tecnologia: 'wire',
}

/** Categorias conhecidas mantêm o layout; as novas ciclam pelos estilos existentes. */
export function resolveCategoryLayout(slug: string, index: number): CategorySectionLayout {
  return (
    PREFERRED_CATEGORY_LAYOUTS[slug] ??
    HOME_CATEGORY_LAYOUTS[index % HOME_CATEGORY_LAYOUTS.length]
  )
}

export function articlesNeededForLayout(layout: CategorySectionLayout): number {
  switch (layout) {
    case 'stack':
    case 'cinema':
      return 3
    default:
      return 4
  }
}
