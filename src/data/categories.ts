import type { Category, CategorySlug } from '@/types'

export const categories: Category[] = [
  {
    slug: 'politica',
    name: 'Política',
    description:
      'Cobertura institucional, governação e actualidade política em Angola e no exterior.',
  },
  {
    slug: 'economia',
    name: 'Economia',
    description:
      'Mercados, investimento, petróleo, diversificação económica e finanças.',
  },
  {
    slug: 'sociedade',
    name: 'Sociedade',
    description:
      'Comunidades, educação, saúde, inclusão e dinâmicas sociais no país.',
  },
  {
    slug: 'internacional',
    name: 'Internacional',
    description:
      'África, CPLP e principais desenvolvimentos no cenário mundial.',
  },
  {
    slug: 'desporto',
    name: 'Desporto',
    description:
      'Girabola, selecções nacionais, competições africanas e internacionais.',
  },
  {
    slug: 'cultura',
    name: 'Cultura',
    description:
      'Artes, património, literatura, música e identidade cultural angolana.',
  },
  {
    slug: 'entretenimento',
    name: 'Entretenimento',
    description:
      'Cinema, televisão, espectáculos e vida cultural contemporânea.',
  },
  {
    slug: 'tecnologia',
    name: 'Tecnologia',
    description:
      'Inovação digital, telecomunicações, startups e transformação tecnológica.',
  },
  {
    slug: 'angola',
    name: 'Angola',
    description:
      'Actualidade nacional: vida pública, economia e sociedade em Angola.',
  },
]

export const categoryMap = Object.fromEntries(
  categories.map((c) => [c.slug, c]),
) as Record<CategorySlug, Category>

export const navCategories: CategorySlug[] = [
  'angola',
  'politica',
  'economia',
  'sociedade',
  'internacional',
  'desporto',
  'cultura',
  'entretenimento',
  'tecnologia',
]
