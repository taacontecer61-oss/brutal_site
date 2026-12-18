import type { Author } from '@/types'

export const authors: Author[] = [
  {
    id: 'redacao',
    name: 'Redacção Kwanza News',
    role: 'Redacção',
    bio: 'Equipa editorial do portal Kwanza News.',
  },
  {
    id: 'ana-costa',
    name: 'Ana Costa',
    role: 'Correspondente de Economia',
  },
  {
    id: 'miguel-santos',
    name: 'Miguel Santos',
    role: 'Editor de Política',
  },
  {
    id: 'lucia-fernandes',
    name: 'Lúcia Fernandes',
    role: 'Repórter de Sociedade',
  },
  {
    id: 'paulo-matias',
    name: 'Paulo Matias',
    role: 'Editor de Desporto',
  },
  {
    id: 'sara-neto',
    name: 'Sara Neto',
    role: 'Crítica Cultural',
  },
]

export const authorMap = Object.fromEntries(authors.map((a) => [a.id, a]))
