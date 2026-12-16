import { Link } from 'react-router-dom'
import { Seo } from '@/components/seo/Seo'
import { useCategories } from '@/lib/useCategories'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  const categories = useCategories()
  return (
    <>
      <Seo
        title="Página não encontrada"
        description="A página solicitada não existe no Kwanza News."
        path="/404"
        noindex
      />
      <div className={`container page-shell ${styles.page}`}>
        <p className={styles.code}>404</p>
        <h1 className="page-title">Página não encontrada</h1>
        <p className="page-lead">
          A ligação pode estar incorrecta ou o conteúdo já não está disponível.
        </p>
        <div className={styles.actions}>
          <Link to="/" className="btn btn--primary">
            Ir para o início
          </Link>
          <Link to="/pesquisa" className={styles.secondary}>
            Pesquisar notícias
          </Link>
        </div>
        <h2 className={styles.sub}>Categorias principais</h2>
        <ul className={styles.cats}>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link to={`/${c.slug}`}>{c.name}</Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
