import { Link, useSearchParams } from 'react-router-dom'
import styles from './Pagination.module.css'

interface Props {
  page: number
  totalPages: number
  paramName?: string
}

export function Pagination({ page, totalPages, paramName = 'page' }: Props) {
  const [params] = useSearchParams()

  if (totalPages <= 1) return null

  function hrefFor(p: number) {
    const next = new URLSearchParams(params)
    if (p <= 1) next.delete(paramName)
    else next.set(paramName, String(p))
    const qs = next.toString()
    return qs ? `?${qs}` : '?'
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  )

  const withEllipsis: (number | '…')[] = []
  pages.forEach((p, i) => {
    if (i > 0 && p - (pages[i - 1] as number) > 1) withEllipsis.push('…')
    withEllipsis.push(p)
  })

  return (
    <nav className={styles.nav} aria-label="Paginação">
      {page > 1 ? (
        <Link to={hrefFor(page - 1)} className={styles.btn} rel="prev">
          Anterior
        </Link>
      ) : (
        <span className={`${styles.btn} ${styles.disabled}`}>Anterior</span>
      )}

      <ul className={styles.pages}>
        {withEllipsis.map((p, i) =>
          p === '…' ? (
            <li key={`e-${i}`} className={styles.ellipsis}>
              …
            </li>
          ) : (
            <li key={p}>
              {p === page ? (
                <span className={`${styles.page} ${styles.current}`} aria-current="page">
                  {p}
                </span>
              ) : (
                <Link to={hrefFor(p)} className={styles.page}>
                  {p}
                </Link>
              )}
            </li>
          ),
        )}
      </ul>

      {page < totalPages ? (
        <Link to={hrefFor(page + 1)} className={styles.btn} rel="next">
          Seguinte
        </Link>
      ) : (
        <span className={`${styles.btn} ${styles.disabled}`}>Seguinte</span>
      )}
    </nav>
  )
}
