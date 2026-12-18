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
        O Kwanza News disponibiliza espaços publicitários no portal, sempre identificados
        como publicidade e distintos do conteúdo editorial.
      </p>
      <h2>Formatos</h2>
      <ul>
        <li>Publicidade superior na homepage (970 × 250 px)</li>
        <li>Banner horizontal no cabeçalho (970 × 90 px)</li>
        <li>Publicidade lateral junto às categorias (300 × 250 px)</li>
        <li>Publicidade entre contentores de categorias (970 × 250 px)</li>
      </ul>
      <p>
        Para pedidos comerciais, utilize a página de{' '}
        <Link to="/contactos">contactos</Link> ou envie a proposta pela página de{' '}
        <Link to="/opiniao">opinião</Link>, indicando o assunto Publicidade.
      </p>
    </InstitutionalPage>
  )
}
