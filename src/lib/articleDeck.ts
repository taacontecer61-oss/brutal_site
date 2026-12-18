const PLACEHOLDER_DECKS = new Set([
  'pendente',
  'rascunho',
  'draft',
  'sem resumo',
  'n/a',
  '-',
  '—',
])

/** Texto de abertura visível no portal: resumo editorial, ou o subtítulo se o resumo for um estado interno. */
export function articleDeck(article: {
  title: string
  summary?: string | null
  subtitle?: string | null
}): string {
  const summary = article.summary?.trim() ?? ''
  const subtitle = article.subtitle?.trim() ?? ''
  const summaryUsable =
    Boolean(summary) &&
    summary !== article.title &&
    !PLACEHOLDER_DECKS.has(summary.toLowerCase())

  if (summaryUsable) return summary
  if (subtitle && subtitle !== article.title) return subtitle
  return ''
}
