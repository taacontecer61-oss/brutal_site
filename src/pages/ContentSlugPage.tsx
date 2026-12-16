import { useParams } from 'react-router-dom'
import { PageStatus } from '@/components/common/PageStatus'
import { LoadingPage } from '@/components/skeleton/Skeleton'
import { useAsync } from '@/lib/useAsync'
import { getAllCategories } from '@/services/content'
import { ArticlePage } from './ArticlePage'
import { CategoryPage } from './CategoryPage'

/**
 * Resolve /:slug — prioriza categoria activa (inclui as criadas no admin);
 * caso contrário trata o slug como artigo.
 */
export function ContentSlugPage() {
  const { slug } = useParams()
  const { data, error } = useAsync(async () => {
    if (!slug) return 'missing' as const
    const categories = await getAllCategories()
    return categories.some((category) => category.slug === slug)
      ? ('category' as const)
      : ('article' as const)
  }, [slug])

  if (error) return <PageStatus error />
  if (!data) return <LoadingPage label="A carregar conteúdo" />
  if (data === 'missing') return <PageStatus error />
  if (data === 'category') return <CategoryPage />
  return <ArticlePage />
}
