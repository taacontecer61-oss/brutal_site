import type { NewsArticle } from '@/types'
import { ensureUniqueSlug, slugify } from '@/lib/slugify'

/**
 * Conteúdos de DEMONSTRAÇÃO para o frontend.
 * Não representam factos jornalísticos verificados.
 */
const rawArticles: Omit<NewsArticle, 'slug'>[] = [
  {
    title: 'Angola prevê crescimento de 3,1% no PIB em 2026',
    subtitle: 'Projecções oficiais apontam para recuperação gradual da actividade económica',
    summary:
      'As projecções oficiais indicam um crescimento moderado da economia angolana, com destaque para a diversificação e o investimento privado. Conteúdo de demonstração.',
    category: 'economia',
    authorId: 'ana-costa',
    publishedAt: '2026-10-14T08:30:00+01:00',
    readingTimeMinutes: 4,
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80',
    imageAlt: 'Skyline urbano moderno junto à água',
    imageCaption: 'Imagem ilustrativa — demonstração editorial',
    featured: true,
    highlight: true,
    tags: ['PIB', 'crescimento', 'economia'],
    content: `
<p><em>Nota: este artigo é conteúdo de demonstração do frontend Kwanza News e não constitui reportagem factual.</em></p>
<p>As autoridades económicas apresentaram cenários de crescimento para 2026, destacando a necessidade de consolidar reformas estruturais e atrair investimento em sectores não petrolíferos.</p>
<h2>Principais factores</h2>
<p>Entre os factores referidos estão a estabilização cambial, o reforço das cadeias produtivas locais e a melhoria do ambiente de negócios.</p>
<blockquote>«A diversificação continua a ser o eixo central da estratégia económica.» — Redacção (texto demonstrativo)</blockquote>
<p>Analistas consultados para este exercício editorial sublinham que a trajectória dependerá da execução orçamental e da dinâmica regional.</p>
<ul>
<li>Investimento em infra-estruturas</li>
<li>Apoio às PME</li>
<li>Transição energética gradual</li>
</ul>
<h3>Perspectiva a médio prazo</h3>
<p>O cenário de 3,1% é apresentado como base de trabalho para o planeamento orçamental e para a comunicação com parceiros internacionais.</p>
`,
    seo: {
      title: 'Angola prevê crescimento de 3,1% no PIB em 2026 | Kwanza News',
      description:
        'Projecções de crescimento económico para Angola em 2026. Artigo de demonstração do portal Kwanza News.',
      keywords: ['Angola', 'PIB', 'economia', '2026'],
    },
  },
  {
    title: 'Governo reforça diálogo com parceiros internacionais',
    summary:
      'Agenda diplomática inclui reuniões sobre cooperação económica e estabilidade regional. Conteúdo de demonstração.',
    category: 'politica',
    authorId: 'miguel-santos',
    publishedAt: '2026-10-14T07:15:00+01:00',
    readingTimeMinutes: 3,
    image:
      'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Edifício institucional com bandeiras',
    featured: true,
    highlight: true,
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>O Executivo mantém contactos com parceiros bilaterais e multilaterais para reforçar a cooperação em áreas prioritárias.</p>
<h2>Agenda diplomática</h2>
<p>As conversações abrangem comércio, energia e programas de capacitação técnica.</p>
`,
    seo: {
      title: 'Governo reforça diálogo com parceiros internacionais | Kwanza News',
      description: 'Agenda diplomática e cooperação internacional. Demonstração editorial.',
    },
  },
  {
    title: 'Comunidades locais dinamizam iniciativas de inclusão social',
    summary:
      'Projectos comunitários em Luanda e no interior reforçam o acesso a serviços essenciais. Demonstração.',
    category: 'sociedade',
    authorId: 'lucia-fernandes',
    publishedAt: '2026-10-13T16:40:00+01:00',
    readingTimeMinutes: 3,
    image:
      'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Grupo de pessoas em actividade comunitária',
    featured: true,
    highlight: true,
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>Iniciativas locais procuram melhorar o acesso a educação, saúde e emprego jovem através de parcerias com organizações da sociedade civil.</p>
`,
    seo: {
      title: 'Iniciativas de inclusão social nas comunidades | Kwanza News',
      description: 'Projectos comunitários e inclusão social. Demonstração.',
    },
  },
  {
    title: 'África debate transição energética na agenda continental',
    summary:
      'Fóruns regionais discutem investimento em energias renováveis e segurança energética. Demonstração.',
    category: 'internacional',
    authorId: 'redacao',
    publishedAt: '2026-10-13T12:00:00+01:00',
    readingTimeMinutes: 4,
    image:
      'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Painéis solares sob céu azul',
    featured: true,
    highlight: true,
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>Especialistas africanos sublinham a importância de financiar projectos limpos sem comprometer o desenvolvimento industrial.</p>
`,
    seo: {
      title: 'África e a transição energética | Kwanza News',
      description: 'Debate continental sobre energia. Demonstração.',
    },
  },
  {
    title: 'Assembleia Nacional analisa pacote legislativo prioritário',
    summary:
      'Agenda parlamentar inclui propostas sobre governação económica e serviços públicos. Demonstração.',
    category: 'politica',
    authorId: 'miguel-santos',
    publishedAt: '2026-10-12T10:00:00+01:00',
    readingTimeMinutes: 3,
    image:
      'https://images.unsplash.com/photo-1436450412740-6b988f486c6b?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Sala de plenário parlamentar',
    highlight: true,
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>Os grupos parlamentares discutem calendário e priorização das propostas em discussão.</p>
`,
    seo: {
      title: 'Assembleia Nacional analisa pacote legislativo | Kwanza News',
      description: 'Agenda parlamentar. Demonstração.',
    },
  },
  {
    title: 'Exportações não petrolíferas ganham peso no balanço comercial',
    summary:
      'Sectores agrícola e mineiro figuram entre os destaques do relatório trimestral. Demonstração.',
    category: 'economia',
    authorId: 'ana-costa',
    publishedAt: '2026-10-12T09:20:00+01:00',
    readingTimeMinutes: 3,
    image:
      'https://images.unsplash.com/photo-1578574577315-3be57698c82f?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Contentores num porto comercial',
    highlight: true,
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>O relatório aponta melhorias pontuais nas exportações diversificadas, ainda que o petróleo continue dominante.</p>
`,
    seo: {
      title: 'Exportações não petrolíferas em destaque | Kwanza News',
      description: 'Balanço comercial e diversificação. Demonstração.',
    },
  },
  {
    title: 'Sistema de saúde alarga cobertura em municípios prioritários',
    summary:
      'Programa piloto reforça unidades sanitárias e formação de profissionais. Demonstração.',
    category: 'sociedade',
    authorId: 'lucia-fernandes',
    publishedAt: '2026-10-11T15:00:00+01:00',
    readingTimeMinutes: 4,
    image:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Profissional de saúde em ambiente clínico',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>A iniciativa visa reduzir filas de espera e melhorar o atendimento materno-infantil.</p>
`,
    seo: {
      title: 'Cobertura de saúde em municípios prioritários | Kwanza News',
      description: 'Programa de saúde. Demonstração.',
    },
  },
  {
    title: 'CPLP reforça cooperação cultural e educativa',
    summary:
      'Estados membros discutem mobilidade académica e preservação linguística. Demonstração.',
    category: 'internacional',
    authorId: 'redacao',
    publishedAt: '2026-10-11T11:30:00+01:00',
    readingTimeMinutes: 2,
    image:
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Estudantes em biblioteca universitária',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>A cooperação na CPLP mantém o português como eixo de aproximação entre povos.</p>
`,
    seo: {
      title: 'CPLP e cooperação cultural | Kwanza News',
      description: 'Cooperação na CPLP. Demonstração.',
    },
  },
  {
    title: 'Girabola: jornada decisiva define candidatos ao título',
    summary:
      'Clubes da capital e do interior entram na recta final com diferença mínima de pontos. Demonstração.',
    category: 'desporto',
    authorId: 'paulo-matias',
    publishedAt: '2026-10-14T06:00:00+01:00',
    readingTimeMinutes: 2,
    image:
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Campo de futebol com relvado iluminado',
    featured: true,
    highlight: true,
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>A jornada deste fim-de-semana pode alterar o pódio provisório do campeonato nacional.</p>
`,
    seo: {
      title: 'Girabola: jornada decisiva | Kwanza News',
      description: 'Campeonato nacional de futebol. Demonstração.',
    },
  },
  {
    title: 'Selecção nacional prepara estágio para competição africana',
    summary:
      'Comissão técnica convoca jogadores da diáspora e do campeonato local. Demonstração.',
    category: 'desporto',
    authorId: 'paulo-matias',
    publishedAt: '2026-10-10T18:00:00+01:00',
    readingTimeMinutes: 3,
    image:
      'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Jogadores de futebol em treino',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>O estágio serve para consolidar opções tácticas e avaliar o estado físico do plantel.</p>
`,
    seo: {
      title: 'Selecção nacional em estágio | Kwanza News',
      description: 'Preparação da selecção. Demonstração.',
    },
  },
  {
    title: 'Angola celebra a sua cultura e identidade em festival urbano',
    summary:
      'Música, dança e artes visuais ocupam espaços públicos durante uma semana. Demonstração.',
    category: 'cultura',
    authorId: 'sara-neto',
    publishedAt: '2026-10-13T09:00:00+01:00',
    readingTimeMinutes: 3,
    image:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Festival cultural com público',
    highlight: true,
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>O festival reúne artistas emergentes e nomes consagrados numa programação aberta à cidade.</p>
`,
    seo: {
      title: 'Festival urbano celebra cultura angolana | Kwanza News',
      description: 'Cultura e identidade. Demonstração.',
    },
  },
  {
    title: 'Literatura angolana ganha novas traduções no mercado europeu',
    summary:
      'Editoras europeias anunciam catálogo com autores contemporâneos. Demonstração.',
    category: 'cultura',
    authorId: 'sara-neto',
    publishedAt: '2026-10-09T14:00:00+01:00',
    readingTimeMinutes: 2,
    image:
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Livros empilhados numa mesa',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>As traduções alargam o alcance da prosa e da poesia angolanas junto de novos leitores.</p>
`,
    seo: {
      title: 'Literatura angolana em tradução | Kwanza News',
      description: 'Traduções literárias. Demonstração.',
    },
  },
  {
    title: 'Estreia cinematográfica angolana marca a temporada cultural',
    summary:
      'Novo filme de ficção estreia em salas de Luanda e Benguela. Demonstração.',
    category: 'entretenimento',
    authorId: 'sara-neto',
    publishedAt: '2026-10-12T20:00:00+01:00',
    readingTimeMinutes: 2,
    image:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Sala de cinema com ecrã iluminado',
    highlight: true,
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>A produção destaca temas urbanos e o olhar de uma nova geração de cineastas.</p>
`,
    seo: {
      title: 'Estreia cinematográfica angolana | Kwanza News',
      description: 'Cinema nacional. Demonstração.',
    },
  },
  {
    title: 'Concertos ao ar livre regressam aos jardins da capital',
    summary:
      'Programação musical gratuita atrai famílias e jovens aos fins-de-semana. Demonstração.',
    category: 'entretenimento',
    authorId: 'redacao',
    publishedAt: '2026-10-08T17:30:00+01:00',
    readingTimeMinutes: 2,
    image:
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Concerto ao ar livre com público',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>A iniciativa combina artistas locais e convidados da região austral de África.</p>
`,
    seo: {
      title: 'Concertos ao ar livre em Luanda | Kwanza News',
      description: 'Música ao vivo. Demonstração.',
    },
  },
  {
    title: 'Startups angolanas aceleram soluções de pagamentos digitais',
    summary:
      'Ecossistema fintech atrai atenção de investidores regionais. Demonstração.',
    category: 'tecnologia',
    authorId: 'redacao',
    publishedAt: '2026-10-13T08:00:00+01:00',
    readingTimeMinutes: 3,
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Dashboard digital em ecrã de computador',
    highlight: true,
    featured: true,
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>Empreendedores locais desenvolvem aplicações de pagamentos e crédito para PME.</p>
`,
    seo: {
      title: 'Startups e pagamentos digitais em Angola | Kwanza News',
      description: 'Fintech e inovação. Demonstração.',
    },
  },
  {
    title: 'Cobertura de internet móvel alarga-se às zonas rurais',
    summary:
      'Operadoras anunciam expansão de rede 4G em províncias do interior. Demonstração.',
    category: 'tecnologia',
    authorId: 'redacao',
    publishedAt: '2026-10-07T13:00:00+01:00',
    readingTimeMinutes: 3,
    image:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Pessoas a trabalhar com dispositivos digitais',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>A expansão procura reduzir a exclusão digital e apoiar serviços públicos online.</p>
`,
    seo: {
      title: 'Internet móvel no interior de Angola | Kwanza News',
      description: 'Expansão de rede. Demonstração.',
    },
  },
  {
    title: 'Banco central mantém prudência na política monetária',
    summary:
      'Comunicado destaca monitorização da inflação e estabilidade do kwanza. Demonstração.',
    category: 'economia',
    authorId: 'ana-costa',
    publishedAt: '2026-10-10T09:00:00+01:00',
    readingTimeMinutes: 3,
    image:
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Gráficos financeiros em ecrã',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>A instituição reitera o compromisso com a estabilidade de preços a médio prazo.</p>
`,
    seo: {
      title: 'Política monetária e estabilidade | Kwanza News',
      description: 'Banco central. Demonstração.',
    },
  },
  {
    title: 'Reforma administrativa avança em fase piloto nas províncias',
    summary:
      'Modernização dos serviços públicos inclui digitalização de processos. Demonstração.',
    category: 'politica',
    authorId: 'miguel-santos',
    publishedAt: '2026-10-09T11:00:00+01:00',
    readingTimeMinutes: 3,
    image:
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Documentos e computador numa secretária',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>O piloto avalia tempos de resposta e satisfação dos utentes em três províncias.</p>
`,
    seo: {
      title: 'Reforma administrativa em fase piloto | Kwanza News',
      description: 'Modernização do Estado. Demonstração.',
    },
  },
  {
    title: 'Educação técnica reforça formação para o mercado de trabalho',
    summary:
      'Novos cursos profissionais alinhados com necessidades das empresas. Demonstração.',
    category: 'sociedade',
    authorId: 'lucia-fernandes',
    publishedAt: '2026-10-08T10:00:00+01:00',
    readingTimeMinutes: 3,
    image:
      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Sala de aula com estudantes',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>A oferta formativa privilegia áreas industriais, logística e tecnologias digitais.</p>
`,
    seo: {
      title: 'Educação técnica e emprego | Kwanza News',
      description: 'Formação profissional. Demonstração.',
    },
  },
  {
    title: 'Mercados africanos acompanham volatilidade das matérias-primas',
    summary:
      'Petróleo e minerais influenciam perspectivas de crescimento regional. Demonstração.',
    category: 'internacional',
    authorId: 'ana-costa',
    publishedAt: '2026-10-06T16:00:00+01:00',
    readingTimeMinutes: 4,
    image:
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Análise de mercados financeiros',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>Economistas alertam para a necessidade de amortecedores fiscais face à volatilidade externa.</p>
`,
    seo: {
      title: 'Matérias-primas e mercados africanos | Kwanza News',
      description: 'Economia regional. Demonstração.',
    },
  },
  {
    title: 'Basquetebol nacional prepara fase final do campeonato',
    summary:
      'Equipas apuradas disputam título em formato concentrado. Demonstração.',
    category: 'desporto',
    authorId: 'paulo-matias',
    publishedAt: '2026-10-05T19:00:00+01:00',
    readingTimeMinutes: 2,
    image:
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Jogo de basquetebol em pavilhão',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>A fase final promete jogos equilibrados e forte presença de adeptos.</p>
`,
    seo: {
      title: 'Fase final do basquetebol nacional | Kwanza News',
      description: 'Basquetebol. Demonstração.',
    },
  },
  {
    title: 'Museu nacional apresenta exposição sobre património costeiro',
    summary:
      'Mostra reúne fotografia, objectos e relatos orais de comunidades piscatórias. Demonstração.',
    category: 'cultura',
    authorId: 'sara-neto',
    publishedAt: '2026-10-04T12:00:00+01:00',
    readingTimeMinutes: 3,
    image:
      'https://images.unsplash.com/photo-1566127444979-b3d2b654e3d7?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Interior de museu com visitantes',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>A exposição destaca a relação entre território, memória e práticas culturais.</p>
`,
    seo: {
      title: 'Exposição sobre património costeiro | Kwanza News',
      description: 'Museu e património. Demonstração.',
    },
  },
  {
    title: 'Plataforma de streaming estreia série produzida em Luanda',
    summary:
      'Ficção contemporânea aborda temas urbanos e juventude. Demonstração.',
    category: 'entretenimento',
    authorId: 'redacao',
    publishedAt: '2026-10-03T21:00:00+01:00',
    readingTimeMinutes: 2,
    image:
      'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Televisão com conteúdo em streaming',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>A série foi filmada em locações reais da capital e conta com elenco maioritariamente local.</p>
`,
    seo: {
      title: 'Série produzida em Luanda estreia em streaming | Kwanza News',
      description: 'Entretenimento digital. Demonstração.',
    },
  },
  {
    title: 'Inteligência artificial chega às salas de aula em projecto-piloto',
    summary:
      'Escolas testam ferramentas de apoio ao estudo com supervisão pedagógica. Demonstração.',
    category: 'tecnologia',
    authorId: 'redacao',
    publishedAt: '2026-10-02T08:30:00+01:00',
    readingTimeMinutes: 4,
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Ilustração conceptual de inteligência artificial',
    content: `
<p><em>Conteúdo de demonstração.</em></p>
<p>O projecto avalia benefícios e riscos éticos da utilização de IA no ensino secundário.</p>
`,
    seo: {
      title: 'IA na educação: projecto-piloto | Kwanza News',
      description: 'Tecnologia na educação. Demonstração.',
    },
  },
]

function buildArticles(): NewsArticle[] {
  const existing = new Set<string>()
  return rawArticles.map((article) => {
    const base = slugify(article.title)
    const year = new Date(article.publishedAt).getFullYear()
    const slug = ensureUniqueSlug(base, existing, year)
    existing.add(slug)
    return { ...article, slug }
  })
}

export const articles: NewsArticle[] = buildArticles()
