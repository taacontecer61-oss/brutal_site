import { InstitutionalPage } from './InstitutionalPage'

export function AboutPage() {
  return (
    <InstitutionalPage
      title="Sobre nós"
      path="/sobre-nos"
      description="Conheça a missão editorial do portal Kwanza News."
    >
      <p>
        O <strong>Kwanza News</strong> é um portal de notícias nacionais e internacionais.
        Acompanha a actualidade de Angola e os desenvolvimentos que marcam África, a CPLP e o
        cenário mundial.
      </p>
      <h2>Missão</h2>
      <p>
        Informar com clareza, proximidade e rigor, em política, economia, sociedade, desporto,
        cultura, tecnologia e nas coberturas em directo.
      </p>
      <h2>Edições</h2>
      <p>
        A edição nacional concentra-se na vida pública, económica e social do país. A edição
        internacional acompanha África e os principais acontecimentos globais, com o mesmo
        critério de verificação e contexto.
      </p>
    </InstitutionalPage>
  )
}
