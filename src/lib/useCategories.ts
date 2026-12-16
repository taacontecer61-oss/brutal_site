import { categories as fallbackCategories } from '@/data/categories'
import { orderEditorialCategories } from '@/lib/categoryLabel'
import { useAsync } from '@/lib/useAsync'
import { getAllCategories } from '@/services/content'
import type { Category } from '@/types'

/** Categorias activas da API (com fallback estático enquanto carrega / em demo). */
export function useCategories(): Category[] {
  const { data } = useAsync(() => getAllCategories(), [])
  return orderEditorialCategories(data ?? fallbackCategories)
}
