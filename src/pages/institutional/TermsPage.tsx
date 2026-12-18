import { InstitutionalPage } from './InstitutionalPage'

export function TermsPage() {
  return (
    <InstitutionalPage
      title="Termos e condições"
      path="/termos-e-condicoes"
      description="Termos e condições de utilização do portal Kwanza News."
    >
      <p>
        Ao utilizar o portal Kwanza News, o utilizador aceita as presentes condições de
        utilização. Os conteúdos publicados destinam-se a informar o público sobre a
        actualidade nacional e internacional.
      </p>
      <h2>Utilização</h2>
      <p>
        É permitido consultar, partilhar ligações e citar extractos curtos com menção à
        fonte. A reprodução integral de conteúdos requer autorização prévia.
      </p>
      <h2>Responsabilidade</h2>
      <p>
        O portal esforça-se por manter a informação actualizada. A disponibilidade do serviço
        pode ser interrompida por manutenção ou falhas técnicas.
      </p>
    </InstitutionalPage>
  )
}
