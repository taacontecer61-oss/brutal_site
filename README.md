# Kwanza News

Portal de notícias editorial sobre Angola e o mundo. O frontend público consome a API pública em `server/` (`/api/public/*`), com fallback para dados locais de demonstração; a API administrativa é a base do CMS editorial.

## Stack

**Frontend**

- React 19 + TypeScript
- Vite
- React Router
- CSS Modules + design tokens
- Lucide React
- React Helmet Async

**Backend (em construção)**

- Node.js + Fastify
- MySQL 8 + Drizzle ORM
- Sessões em cookie HttpOnly + RBAC
- Ficheiros multimédia em disco (`server/storage/media`)

## Arranque do frontend público

```bash
npm install
npm run dev
```

## Painel administrativo (DCI Control)

Projecto autónomo em `dcicontrol/`, ligado à API existente:

```bash
cd dcicontrol
npm install
npm run dev
```

Abre `http://localhost:5174`  
Login inicial: `admin@kwanzanews.ao` / `ChangeMeNow!2026`

Na raiz: `npm run dev:admin`

Build de produção:

```bash
npm run build
npm run preview
```

## Arranque da API

Requisitos: Node.js 20+ e MariaDB/MySQL. Neste ambiente de desenvolvimento a base corre em **MariaDB na porta 3307** (`server/.mysql-data`), para não colidir com o MySQL 8.0 já instalado na 3306.

```bash
cd server
cp .env.example .env
npm install
npm run db:start      # arranca MariaDB local (porta 3307), se necessário
npm run db:setup      # migrações + seed (admin, roles, categorias, autores)
npm run dev
```

A API fica em `http://localhost:3001`. Conta inicial (definida em `.env`):

- e-mail: `admin@kwanzanews.ao`
- palavra-passe: `ChangeMeNow!2026`

Altere a palavra-passe após o primeiro acesso.

Verificação rápida:

```bash
curl http://localhost:3001/health
```

Login administrativo:

```bash
curl -c cookies.txt -X POST http://localhost:3001/api/admin/session \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@kwanzanews.ao\",\"password\":\"ChangeMeNow!2026\"}"

curl -b cookies.txt http://localhost:3001/api/admin/dashboard
```

Na raiz do repositório também pode usar `npm run dev:server`, `npm run db:setup`, etc.

## Rotas públicas (frontend)

| Rota | Página |
|------|--------|
| `/` | Página inicial |
| `/politica` … `/tecnologia` | Categorias |
| `/:slug` | Artigo |
| `/pesquisa?q=` | Pesquisa |
| `/arquivo` | Arquivo por data |
| `/videos`, `/videos/:slug` | Vídeos |
| `/galeria`, `/galeria/:slug` | Galerias |
| `/em-direto` | Coberturas em directo (API) ou cronologia demo |
| `/em-direto/:slug` | Detalhe da cobertura (actualiza a cada 15 s enquanto estiver em directo/pausa) |
| `/sobre-nos`, `/contactos`, … | Institucionais |

## Dados e integração (API pública)

O site público lê conteúdos de `/api/public/*` (artigos, categorias, autores, pesquisa, em directo, vídeos e galerias) através de `src/lib/api.ts` e `src/services/content.ts` (funções assíncronas). As visualizações são enviadas para `POST /api/public/events/view` (artigos, coberturas, vídeos e galerias; uma vez por sessão e conteúdo). Os ficheiros multimédia são servidos em `/media/:id/original|thumb`.

**Desenvolvimento:** arranque a API (`npm run dev:server`) e o site (`npm run dev`). O `vite.config.ts` faz proxy de `/api` e `/media` para `http://127.0.0.1:3001`, tal como o painel. Para apontar para outra origem em produção, defina `VITE_API_URL`; nesse caso a origem do site tem de constar em `CORS_ORIGIN` (ver `server/.env.example`).

**Estratégia API-first com fallback:**

| Situação | Comportamento |
|----------|---------------|
| API responde com dados | Mostra a API |
| API responde `200` com lista vazia | Estado vazio (não mostra demo) |
| Erro de rede, timeout ou `5xx` | Dados locais de demonstração + aviso (`demo-banner`) |
| `404` num detalhe | Página «não encontrado» |

Os dados de demonstração continuam em `src/data/*` (acedidos por `src/services/demoContent.ts`) e **não** devem ser tratados como factos jornalísticos. A página `/em-direto` sonda a lista a cada 15 s e o detalhe usa `/api/public/live/:slug/updates?since=` enquanto a cobertura estiver em directo ou em pausa; coberturas encerradas surgem como arquivo.
Documentação operacional do CMS (liveblog, permissões, analítica, migrações): [`docs/EDITORIAL-OPS.md`](docs/EDITORIAL-OPS.md).

## SEO

- Metadados por página (`Seo` + Helmet)
- `lang="pt-AO"`
- JSON-LD (`NewsArticle`, `BreadcrumbList`, `NewsMediaOrganization`)
- `public/robots.txt`
- `public/sitemap.xml` gerado em build (`npm run sitemap`): com `API_URL` (ou `VITE_API_URL`) definido, obtém os URLs de `/api/public/sitemap-data` (artigos, categorias, autores, directos, vídeos e galerias); sem `API_URL`, ou se a API falhar, usa a lista local de desenvolvimento. `SITE_URL` altera o domínio base e `SITEMAP_STRICT=1` falha em vez de recorrer à lista local. Exemplo: `API_URL=https://api.kwanzanews.ao npm run sitemap`
- Feed RSS anunciado em `index.html` (`<link rel="alternate" type="application/rss+xml" href="/api/public/rss.xml">`); em produção, encaminhe `/api` para o servidor ou ajuste o `href` para a origem da API
- Página de autor em `/autor/:slug` (API `/api/public/authors/:slug`); o artigo mostra localização, créditos, fontes e galeria quando existem

**Nota:** a app é SPA client-side. Para indexação óptima em produção, recomenda-se pré-renderização ou SSR numa fase posterior, sem alterar o contrato da camada `services/content`. Os campos SEO da API (`seoTitle`, `seoDescription`, `noindex`) são usados quando existem.

## Slugs

Slugs semânticos via `src/lib/slugify.ts` — sem IDs numéricos. O slug publicado é estável; alterações futuras devem ser explícitas e acompanhadas de redireccionamento 301 no backend. A API rejeita slugs reservados que colidem com rotas fixas (`admin`, categorias, `pesquisa`, etc.).
