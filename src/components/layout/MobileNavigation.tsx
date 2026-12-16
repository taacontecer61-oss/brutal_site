import { useEffect, useRef } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { useCategories } from '@/lib/useCategories'
import styles from './MobileNavigation.module.css'

interface Props {
  open: boolean
  onClose: () => void
  onSearch: () => void
}

export function MobileNavigation({ open, onClose, onSearch }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const categories = useCategories()

  useEffect(() => {
    if (open) closeRef.current?.focus()
  }, [open])

  if (!open) return null

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Menu de navegação"
      id="mobile-navigation"
    >
      <div className={styles.panel}>
        <div className={styles.head}>
          <span className={styles.title}>Menu</span>
          <button
            ref={closeRef}
            type="button"
            className={styles.close}
            aria-label="Fechar menu"
            onClick={onClose}
          >
            <X size={22} />
          </button>
        </div>
        <button type="button" className={styles.search} onClick={onSearch}>
          <Search size={18} aria-hidden="true" />
          Pesquisar notícias
        </button>
        <ul className={styles.list}>
          <li>
            <NavLink to="/" end onClick={onClose}>
              Início
            </NavLink>
          </li>
          {categories.map((category) => (
            <li key={category.slug}>
              <NavLink to={`/${category.slug}`} onClick={onClose}>
                {category.name}
              </NavLink>
            </li>
          ))}
          <li>
            <Link to="/em-direto" onClick={onClose}>
              Em directo
            </Link>
          </li>
          <li>
            <Link to="/videos" onClick={onClose}>
              Vídeos
            </Link>
          </li>
          <li>
            <Link to="/galeria" onClick={onClose}>
              Galeria
            </Link>
          </li>
          <li>
            <Link to="/arquivo" onClick={onClose}>
              Arquivo
            </Link>
          </li>
          <li>
            <Link to="/sobre-nos" onClick={onClose}>
              Sobre nós
            </Link>
          </li>
          <li>
            <Link to="/contactos" onClick={onClose}>
              Contactos
            </Link>
          </li>
          <li>
            <Link to="/opiniao" onClick={onClose}>
              Opinião
            </Link>
          </li>
        </ul>
      </div>
      <button
        type="button"
        className={styles.backdrop}
        aria-label="Fechar menu"
        onClick={onClose}
      />
    </div>
  )
}
