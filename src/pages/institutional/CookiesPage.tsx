import { DelayedSkeleton, SkeletonText } from '@/components/skeleton/Skeleton'
import { useConsent } from '@/lib/consent/ConsentContext'
import { InstitutionalPage } from './InstitutionalPage'
import styles from './InstitutionalPage.module.css'

const TYPE_LABEL: Record<string, string> = {
  first_party: 'Próprio',
  third_party: 'Terceiro',
  storage: 'Armazenamento local',
  resource: 'Recurso externo',
}

export function CookiesPage() {
  const { policy, openPreferences, ready } = useConsent()
  const paragraphs = policy?.policy?.content.split(/\n\n+/).filter(Boolean) ?? []
  const loadingPolicy = !ready && paragraphs.length === 0

  return (
    <InstitutionalPage
      title="Política de cookies"
      path="/politica-de-cookies"
      description="Informação sobre cookies e tecnologias semelhantes no Kwanza News, e como gerir o consentimento."
    >
      {loadingPolicy && (
        <DelayedSkeleton pending label="A carregar a política de cookies">
          <SkeletonText lines={5} height="1rem" shimmer />
        </DelayedSkeleton>
      )}
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 48)}>{paragraph}</p>
      ))}
      <h2>Inventário</h2>
      <p>Lista verificada no código do portal e actualizada pela redacção. Não inclui cookies que não tenham sido identificados.</p>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Tecnologia</th>
              <th>Serviço</th>
              <th>Categoria</th>
              <th>Tipo</th>
              <th>Duração</th>
              <th>Consentimento</th>
            </tr>
          </thead>
          <tbody>
            {(policy?.inventory ?? []).map((item) => (
              <tr key={item.id}>
                <td>{item.cookieName}</td>
                <td>{item.provider}</td>
                <td>{item.categorySlug}</td>
                <td>{TYPE_LABEL[item.cookieType] ?? item.cookieType}</td>
                <td>{item.duration}</td>
                <td>{item.requiresConsent ? 'Sim' : 'Não'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <button type="button" className={styles.cookieButton} onClick={openPreferences}>
          Definições de Cookies
        </button>
      </p>
      <p>
        Este texto descreve o funcionamento do sistema. Não constitui certificação jurídica e deve ser revisto
        à luz da Lei n.º 22/11, de 17 de Junho, e das regras aplicáveis a visitantes de outras jurisdições.
      </p>
    </InstitutionalPage>
  )
}
