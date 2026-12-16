# Consentimento de cookies — Kwanza News

Documento técnico do sistema implementado no portal. Não é um parecer jurídico nem uma certificação.

## O que a auditoria encontrou

Não havia plataforma de consentimento. O `index.html` não carrega Google Analytics, Google Tag Manager, Meta Pixel nem Google Ads.

Tecnologias confirmadas no código:

| Tecnologia | Serviço | Finalidade | Categoria | Duração | Domínio | Tipo | Consentimento | Onde |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `kn_session` | Kwanza News | Sessão do painel, HttpOnly | Necessária | Até 12 horas | API | Próprio | Não | DCI Control |
| `kn_vid` | Kwanza News | Identificador pseudónimo da decisão | Necessária | Até o visitante apagar | localStorage | Armazenamento | Não | Portal |
| `kn_cc` | Kwanza News | Cópia local da decisão | Necessária | 180 dias, por omissão | localStorage | Armazenamento | Não | Portal |
| `react-router-scroll-positions` | React Router | Restaurar o scroll | Necessária | Separador | sessionStorage | Armazenamento | Não | Navegação |
| `kn:view:*` | Kwanza News | Não repetir uma visualização | Estatísticas | Separador | sessionStorage | Armazenamento | Sim | Artigos, directos, vídeos, galerias |
| Medição `POST /api/public/events/view` | Kwanza News | Audiência agregada | Estatísticas | Agregados | API | Próprio | Sim | Mesmas páginas |
| YouTube incorporado | Google | Emissão em directo | Marketing | Definida pelo YouTube | youtube.com | Terceiro | Sim | Cobertura em directo |
| Vimeo incorporado | Vimeo | Emissão em directo | Marketing | Definida pelo Vimeo | vimeo.com | Terceiro | Sim | Cobertura em directo |
| Google Fonts | Google | Tipografia | Necessária (recurso, não cookie) | Não aplicável | fonts.googleapis.com | Recurso | Não bloqueado | `index.html` |

Não foram encontrados cookies de preferência de idioma ou tema, mapas, redes de anúncios nem pixels. O banner publicitário do site é uma imagem própria. As redes sociais são apenas ligações de saída.

A medição interna existia e disparava antes de qualquer escolha. Passou a depender da categoria Estatísticas e do cabeçalho `x-kn-consent`, confirmado no servidor. A definição `analytics.enabled` do painel também passou a ser respeitada.

## Como a escolha funciona

- O aviso aparece quando não há decisão válida neste navegador.
- Aceitar, rejeitar ou personalizar grava `kn_cc` e um registo em `cookie_consents`.
- A decisão inclui a versão da política (`2026.1` na origem), a versão do sistema (`1`), a data e a expiração.
- Uma versão publicada com «pedir novo consentimento» invalida as decisões antigas.
- O prazo inicial é 180 dias (`consent.ttl_days`, entre 30 e 730).
- Rejeitar ou retirar o consentimento impede novos carregamentos, apaga cookies opcionais do próprio domínio que estejam no inventário e limpa a deduplicação de visualizações.
- Cookies de `youtube.com` e `vimeo.com` não podem ser apagados pelo portal.
- Não se pede conta, nome, e-mail nem endereço IP para a decisão. Guarda-se um UUID criado no navegador e o grupo de jurisdição (`AO`, `EU`, `OTHER`, `UNKNOWN`), sem o IP.
- A mesma regra de opt-in aplica-se a todas as jurisdições até revisão jurídica.

## Scripts

O painel só aceita `first_party_analytics`, `ga4`, `gtm`, `meta_pixel` e `google_ads`, com o identificador validado. Não há campo para colar JavaScript. O portal só injeta o script oficial depois da categoria correspondente. GTM continua opaco: as etiquetas dentro do contentor não são inspeccionadas.

## Retenção

Decisões expiradas são apagadas 30 dias depois de `expires_at`. Os avisos mostrados seguem o mesmo prazo. O aviso não é contabilizado como consentimento.

## Validação jurídica em aberto

- Qualificação da Lei n.º 22/11 e do RGPD para cada tratamento.
- Se o pedido à Google Fonts, anterior à escolha, deve ser eliminado alojando as fontes no servidor.
- Se o Reino Unido deve permanecer no grupo da União Europeia.
- Texto final das políticas e o prazo de 180 dias.
- Se o clique «Carregar esta emissão» é consentimento suficiente para o YouTube ou o Vimeo.
