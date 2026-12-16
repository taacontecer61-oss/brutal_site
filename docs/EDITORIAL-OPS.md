# Centro de Operações Editoriais — Kwanza News

Documentação operacional das capacidades acrescentadas ao CMS existente (`server/` + `dcicontrol/` + portal `src/`).

## Arquitectura

| Camada | Pasta | Função |
|--------|-------|--------|
| Portal público | `src/` | Consome `/api/public/*` (com fallback para dados demo se a API estiver inacessível) |
| Painel DCI Control | `dcicontrol/` | Gestão editorial autenticada (`/api/admin/*`) |
| API | `server/` | Fastify + MySQL + Drizzle |
| Multimédia | `server/storage/media` | Ficheiros em disco; servir via `/media/:id/:variant` |

## Fluxo editorial de artigos

Estados: `draft` → `in_review` → `approved` / `returned` / `rejected` → `scheduled` / `published` → `archived`.

- Permissões controladas no backend (`server/src/lib/permissions.ts`).
- Agendamento: o servidor publica automaticamente a cada 30s (`publishDueScheduled`), fuso editorial `Africa/Luanda`.
- Revisões: cada gravação cria snapshot em `article_revisions`; restauro disponível no editor.
- Autosave no painel: ~8s após a última alteração, com bloqueio em conflito de versão.

## Notícias em directo (liveblog)

**Não confundir** com streaming de vídeo.

1. Criar cobertura em **Em directo** (`preparation`).
2. Transições: `schedule` → `start` (live) → `pause` / `resume` → `end` → `archive`.
3. Actualizações individuais: rascunho → publicar → retirar.
4. Portal: `/em-direto` e `/em-direto/:slug` com polling a 15s enquanto `live` ou `paused`.

### Transmissão de vídeo (opcional)

O sistema **não** gere chaves RTMP. Configure apenas um URL público de incorporação:

- YouTube Live ou Vimeo (https)
- Campo `streamEmbedUrl` na cobertura
- Nunca colocar stream keys, tokens ou credenciais no frontend ou em campos públicos

## API pública (portal)

Principais rotas:

- `GET /api/public/articles`, `/articles/:slug`
- `GET /api/public/categories`, `/authors`, `/search`
- `GET /api/public/live`, `/live/:slug`, `/live/:slug/updates?since=`
- `GET /api/public/videos`, `/galleries`
- `GET /api/public/trending` — artigos mais lidos
- `POST /api/public/events/view` — métricas agregadas sem PII

## Analítica e relatórios

- Contadores diários em `page_view_daily` (views + sessões hashed).
- Painel **Relatórios** (`reports.read`).
- Sem dados: o UI mostra estado vazio — não inventa métricas.

## Notificações e auditoria

- Notificações internas na transição editorial e no live.
- Auditoria em `audit_logs` (consulta com `audit.read`); registos não são editáveis pela UI.

## Migrações

```bash
cd server
npm run db:migrate
npm run db:seed   # actualiza permissões/roles incluindo live.* e reports.read
```

Migração relevante: `drizzle/0002_editorial_ops_live.sql`.

## Variáveis de ambiente

Ver `server/.env.example`. Incluir origens CORS do portal (`5173`) e do painel (`5174`).

## Módulos acrescentados (fecho de lacunas)

- Campos de artigo: localização, fontes, OG, categorias secundárias, relacionados, galeria
- TipTap: inserção de imagem a partir da biblioteca multimédia
- Comparação de revisões; operações em lote na lista de artigos
- Admin de vídeos e galerias; definições do portal; papel Colaborador
- Dashboard com períodos e gráficos; exportação CSV de relatórios
- RSS (`/api/public/rss.xml`); página pública `/autor/:slug`
- Live: selector de capa e multimédia nas actualizações
- Categorias: SEO + reordenação; filtro de multimédia não utilizada

## Arranque local

```bash
# API
npm run dev:server

# Portal
npm run dev

# Painel
npm run dev:admin
```
