import { Link } from 'react-router-dom'
import { InstitutionalPage } from './InstitutionalPage'

export function PrivacyPage() {
  return (
    <InstitutionalPage
      title="Política de privacidade"
      path="/politica-de-privacidade"
      description="Como o Kwanza News trata dados pessoais no portal e no painel da redacção."
    >
      <p>
        Esta página explica, em linguagem operacional, os tratamentos que o código do Kwanza News realiza
        hoje. Precisa de validação jurídica. Não é uma certificação de conformidade com a Lei n.º 22/11, de
        17 de Junho, nem com o Regulamento Geral sobre a Protecção de Dados.
      </p>
      <h2>Responsável</h2>
      <p>
        O portal Kwanza News é responsável pelos tratamentos descritos aqui. Os pedidos dos titulares podem
        ser dirigidos através da página <Link to="/contactos">Contactos</Link>. O formulário dessa página,
        nesta versão, valida os dados no navegador e não os envia para o servidor.
      </p>
      <h2>Conta da redacção</h2>
      <p>
        O painel administrativo guarda nome, e-mail e uma palavra-passe cifrada das contas da redacção, além
        de uma sessão técnica no cookie <strong>kn_session</strong>. Estes dados servem para autenticar quem
        publica notícias. Não são usados para seguir os leitores.
      </p>
      <h2>Leitura das notícias</h2>
      <p>
        Consultar o portal não exige conta. Sem autorização de estatísticas, o site não envia visualizações
        para a medição interna. Com essa autorização, o servidor recebe o tipo de conteúdo e um identificador
        da peça, calcula um resumo criptográfico a partir do dia, do endereço IP e do agente do navegador, e
        guarda totais e o país de forma agregada. O endereço IP completo não fica gravado na audiência, nem o
        identificador da decisão de cookies.
      </p>
      <h2>Decisão de cookies</h2>
      <p>
        A escolha de cookies fica associada a um identificador pseudónimo criado no próprio navegador. Não
        pedimos nome nem e-mail para a registar. A decisão dura 180 dias, salvo outro prazo definido pela
        redacção, e pode ser alterada em <Link to="/politica-de-cookies">Política de Cookies</Link> ou em
        «Definições de Cookies» no rodapé. O consentimento de cookies não autoriza outros tratamentos.
      </p>
      <h2>Conteúdos de terceiros</h2>
      <p>
        As letras do site são pedidas à Google Fonts antes de qualquer escolha. Esse pedido pode revelar o
        endereço IP à Google; não foi identificado um cookie criado por esse recurso no código. Emissões em
        directo do YouTube ou do Vimeo só carregam depois de uma autorização. Essas plataformas podem tratar
        dados nos seus próprios domínios, fora do controlo directo do portal.
      </p>
      <h2>Visitantes fora de Angola</h2>
      <p>
        A mesma regra de opt-in aplica-se hoje a todos os visitantes: categorias opcionais não arrancam sem
        uma escolha afirmativa. Quem está na União Europeia, no Espaço Económico Europeu ou no Reino Unido
        pode ter direitos adicionais. A adaptação fina por jurisdição está preparada no sistema, mas a
        diferença de regras entre países deve ser decidida por um jurista.
      </p>
      <h2>Conservação e direitos</h2>
      <p>
        As decisões de cookies são apagadas depois de expirarem, acrescidas de 30 dias. Os titulares podem
        pedir acesso, rectificação, oposição ou eliminação dos dados pessoais que lhes digam respeito, nos
        termos da lei que lhes for aplicável.
      </p>
    </InstitutionalPage>
  )
}
