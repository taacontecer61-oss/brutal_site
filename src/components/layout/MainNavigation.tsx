import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ChevronDown, Menu, Search, X } from 'lucide-react'
import { useCategories } from '@/lib/useCategories'
import { MobileNavigation } from './MobileNavigation'
import { SearchOverlay } from './SearchOverlay'
import styles from './MainNavigation.module.css'

const moreLinks = [
  { to: '/videos', label: 'Vídeos' },
  { to: '/galeria', label: 'Galeria' },
  { to: '/arquivo', label: 'Arquivo' },
  { to: '/sobre-nos', label: 'Sobre nós' },
  { to: '/opiniao', label: 'Opinião' },
  { to: '/contactos', label: 'Contactos' },
]

export function MainNavigation() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)
  const moreId = useId()
  const navigate = useNavigate()
  const categories = useCategories()

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMobileOpen(false)
        setSearchOpen(false)
        setMoreOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen || searchOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen, searchOpen])

  return (
    <>
      <nav className={styles.nav} aria-label="Navegação principal">
        <div className={`container ${styles.inner}`}>
          <button
            type="button"
            className={`${styles.iconBtn} ${styles.menuBtn}`}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <ul className={styles.links}>
            <li>
              <NavLink to="/" end className={({ isActive }) => (isActive ? styles.active : undefined)}>
                Início
              </NavLink>
            </li>
            {categories.map((category) => (
              <li key={category.slug}>
                <NavLink
                  to={`/${category.slug}`}
                  className={({ isActive }) => (isActive ? styles.active : undefined)}
                >
                  {category.name}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink
                to="/em-direto"
                className={({ isActive }) =>
                  isActive ? `${styles.active} ${styles.liveLink}` : styles.liveLink
                }
              >
                Em directo
              </NavLink>
            </li>
            <li>
              <div className={styles.more} ref={moreRef}>
                <button
                  type="button"
                  className={styles.moreBtn}
                  aria-expanded={moreOpen}
                  aria-controls={moreId}
                  onClick={() => setMoreOpen((v) => !v)}
                >
                  Mais <ChevronDown size={14} aria-hidden="true" />
                </button>
                {moreOpen && (
                  <ul id={moreId} className={styles.dropdown} role="menu">
                    {moreLinks.map((link) => (
                      <li key={link.to} role="none">
                        <Link
                          to={link.to}
                          role="menuitem"
                          onClick={() => setMoreOpen(false)}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          </ul>

          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Pesquisar"
            onClick={() => setSearchOpen(true)}
          >
            <Search size={20} />
          </button>
        </div>
      </nav>

      <MobileNavigation
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onSearch={() => {
          setMobileOpen(false)
          setSearchOpen(true)
        }}
      />

      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSubmit={(q) => {
          setSearchOpen(false)
          navigate(`/pesquisa?q=${encodeURIComponent(q)}`)
        }}
      />
    </>
  )
}
