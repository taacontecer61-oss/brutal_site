import type { VideoItem } from '@/types'

/**
 * Vídeos de demonstração. Sem sourceUrl = sem leitor (fonte inexistente).
 */
export const videos: VideoItem[] = [
  {
    slug: 'economia-angolana-em-tres-minutos',
    title: 'Economia angolana em três minutos',
    description:
      'Resumo editorial de demonstração sobre indicadores económicos e diversificação.',
    category: 'economia',
    duration: '03:45',
    publishedAt: '2026-10-12T10:00:00+01:00',
    thumbnail:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'bastidores-do-festival-cultural',
    title: 'Bastidores do festival cultural',
    description:
      'Reportagem de demonstração sobre a preparação de um festival urbano.',
    category: 'cultura',
    duration: '05:12',
    publishedAt: '2026-10-10T15:00:00+01:00',
    thumbnail:
      'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'girabola-melhores-momentos',
    title: 'Girabola: melhores momentos da jornada',
    description:
      'Compilação demonstrativa de lances de futebol nacional.',
    category: 'desporto',
    duration: '04:20',
    publishedAt: '2026-10-09T20:00:00+01:00',
    thumbnail:
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'tecnologia-e-juventude-em-luanda',
    title: 'Tecnologia e juventude em Luanda',
    description:
      'Olhar editorial de demonstração sobre hubs e startups na capital.',
    category: 'tecnologia',
    duration: '06:01',
    publishedAt: '2026-10-07T11:00:00+01:00',
    thumbnail:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
  },
]
