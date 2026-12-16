import { Link } from 'react-router-dom'
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  XIcon,
  YoutubeIcon,
} from '@/components/common/SocialIcons'
import { Logo } from '@/components/brand/Logo'
import { useCategories } from '@/lib/useCategories'
import { siteConfig } from '@/data/site'
import { useConsent } from '@/lib/consent/ConsentContext'
import styles from './SiteFooter.module.css'

export function SiteFooter() {
  const year = new Date().getFullYear()
  const { social } = siteConfig
  const categories = useCategories()
  const { openPreferences } = useConsent()
  const national = categories.filter((c) => c.slug !== 'internacional')
  const world = categories.filter((c) => c.slug === 'internacional')

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.top}`}>
        <div className={styles.brand}>
          <Logo variant="light" />
        </div>

        <div className={styles.cols}>
          <div>
            <h2 className={styles.heading}>Links rápidos</h2>
            <ul>
              <li>
                <Link to="/sobre-nos">Sobre nós</Link>
              </li>
              <li>
                <Link to="/contactos">Contactos</Link>
              </li>
              <li>
                <Link to="/opiniao">Opinião</Link>
              </li>
              <li>
                <Link to="/publicidade">Publicidade</Link>
              </li>
              <li>
                <Link to="/arquivo">Arquivo</Link>
              </li>
              <li>
                <Link to="/videos">Vídeos</Link>
              </li>
              <li>
                <Link to="/galeria">Galeria</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className={styles.heading}>Nacional</h2>
            <ul>
              {national.map((c) => (
                <li key={c.slug}>
                  <Link to={`/${c.slug}`}>{c.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={styles.heading}>Mundo</h2>
            <ul>
              {world.map((c) => (
                <li key={c.slug}>
                  <Link to={`/${c.slug}`}>{c.name}</Link>
                </li>
              ))}
              <li>
                <Link to="/em-direto">Em directo</Link>
              </li>
              <li>
                <a href="/api/public/rss.xml">RSS</a>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.follow}>
          <h2 className={styles.heading}>Siga-nos</h2>
          <ul className={styles.social} aria-label="Redes sociais">
            {social.facebook && (
              <li>
                <a href={social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <FacebookIcon size={16} />
                </a>
              </li>
            )}
            {social.x && (
              <li>
                <a href={social.x} target="_blank" rel="noopener noreferrer" aria-label="X">
                  <XIcon size={16} />
                </a>
              </li>
            )}
            {social.instagram && (
              <li>
                <a href={social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <InstagramIcon size={16} />
                </a>
              </li>
            )}
            {social.youtube && (
              <li>
                <a href={social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                  <YoutubeIcon size={16} />
                </a>
              </li>
            )}
            {social.linkedin && (
              <li>
                <a href={social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <LinkedinIcon size={16} />
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className={styles.bottom}>
        <div className={`container ${styles.bottomInner}`}>
          <p>© {year} Kwanza News. Todos os direitos reservados.</p>
          <div className={styles.legal}>
            <Link to="/termos-e-condicoes">Termos e condições</Link>
            <Link to="/politica-de-privacidade">Privacidade</Link>
            <Link to="/politica-de-cookies">Cookies</Link>
            <button type="button" className={styles.cookieSettings} onClick={openPreferences}>
              Definições de Cookies
            </button>
          </div>
          <p className={styles.tag}>{siteConfig.tagline}</p>
        </div>
      </div>
    </footer>
  )
}
