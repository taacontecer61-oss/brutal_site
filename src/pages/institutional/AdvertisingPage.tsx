import { Link } from 'react-router-dom'
import { InstitutionalPage } from './InstitutionalPage'

export function AdvertisingPage() {
  return (
    <InstitutionalPage
      title="Publicidade"
      path="/publicidade"
      description="Informações sobre espaços publicitários no Kwanza News."
    >
      <p>
        O Kwanza News disponibiliza espaços publicitários no cabeçalho e formatos editoriais
        complementares, sempre identificados como publicidade.
      </p>
      <h2>Formatos</h2>
      <ul>
        <li>Banner horizontal no cabeçalho</li>
        <li>Destaques patrocinados claramente identificados</li>
        <li>Presença na newsletter, quando o envio estiver activo</li>
      </ul>
      <p>
        Para pedidos comerciais, utilize a página de{' '}
        <Link to="/contactos">contactos</Link> ou envie a proposta pela página de{' '}
        <Link to="/opiniao">opinião</Link>, indicando o assunto Publicidade.
      </p>
    </InstitutionalPage>
  )
}
