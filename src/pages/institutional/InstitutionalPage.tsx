import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { Seo } from '@/components/seo/Seo'
import styles from './InstitutionalPage.module.css'

interface Props {
  title: string
  path: string
  description: string
  children: ReactNode
}

export function InstitutionalPage({ title, path, description, children }: Props) {
  return (
    <>
      <Seo title={title} description={description} path={path} />
      <div className={`container page-shell ${styles.page}`}>
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: title },
          ]}
        />
        <h1 className="page-title">{title}</h1>
        <div className={styles.content}>{children}</div>
        <p className={styles.back}>
          <Link to="/">Voltar ao início</Link>
        </p>
      </div>
    </>
  )
}
