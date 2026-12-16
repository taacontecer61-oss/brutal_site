import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useConsent } from '@/lib/consent/ConsentContext'
import { decisionIsCurrent, readStored } from '@/lib/consent/storage'
import { EMPTY_CHOICES, type ConsentChoices } from '@/lib/consent/types'
import styles from './ConsentNotice.module.css'

export function ConsentNotice() {
  const consentState = useConsent()
  const {
    policy,
    consent,
    bannerOpen,
    preferencesOpen,
    error,
    pending,
    closePreferences,
    openCustomize,
    save,
  } = consentState
  const titleId = useId()
  const dialogTitleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const bannerRef = useRef<HTMLElement>(null)
  const [draft, setDraft] = useState<ConsentChoices>(EMPTY_CHOICES)
  const [wasOpen, setWasOpen] = useState(false)

  const renew = Boolean(consent && policy && !decisionIsCurrent(consent, policy))

  if (preferencesOpen && !wasOpen) {
    setWasOpen(true)
    const stored = consent ?? readStored()
    if (stored && !renew) {
      setDraft({
        necessary: true,
        preferences: stored.preferences,
        analytics: stored.analytics,
        marketing: stored.marketing,
        personalization: stored.personalization,
      })
    } else {
      setDraft(EMPTY_CHOICES)
    }
  } else if (!preferencesOpen && wasOpen) {
    setWasOpen(false)
  }

  useEffect(() => {
    const banner = bannerRef.current
    if (!bannerOpen || !banner) {
      document.body.style.removeProperty('padding-bottom')
      return
    }
    const apply = () => {
      document.body.style.paddingBottom = `${banner.offsetHeight}px`
    }
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(banner)
    return () => {
      observer.disconnect()
      document.body.style.removeProperty('padding-bottom')
    }
  }, [bannerOpen, preferencesOpen])

  useEffect(() => {
    if (!preferencesOpen) return
    const root = dialogRef.current
    if (!root) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusable = () =>
      [...root.querySelectorAll<HTMLElement>('button, a[href], input, [tabindex]:not([tabindex="-1"])')].filter(
        (element) => !element.hasAttribute('disabled'),
      )
    focusable()[0]?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closePreferences()
        return
      }
      if (event.key !== 'Tab') return
      const items = focusable()
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previous?.focus()
    }
  }, [closePreferences, preferencesOpen])

  const categories = policy?.categories ?? []

  return (
    <>
      {bannerOpen && !preferencesOpen && (
        <section
          ref={bannerRef}
          className={styles.banner}
          role="region"
          aria-labelledby={titleId}
        >
          <div className={styles.inner}>
            <div className={styles.copy}>
              <h2 id={titleId}>A sua privacidade é importante.</h2>
              <p>
                O Kwanza News utiliza cookies e tecnologias semelhantes para garantir o funcionamento do
                portal, melhorar a sua experiência, compreender como os conteúdos são consultados e, quando
                autorizado, apresentar publicidade relevante.
              </p>
              <p>
                Pode aceitar todos os cookies, rejeitar os não essenciais ou personalizar as suas preferências.
              </p>
              <p className={styles.links}>
                <Link to="/politica-de-privacidade">Política de Privacidade</Link>
                <Link to="/politica-de-cookies">Política de Cookies</Link>
              </p>
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.choice} onClick={() => void save('accept_all')} disabled={pending}>
                Aceitar todos
              </button>
              <button
                type="button"
                className={styles.choice}
                onClick={() => void save('reject_optional')}
                disabled={pending}
              >
                Rejeitar não essenciais
              </button>
              <button type="button" className={styles.choice} onClick={openCustomize} disabled={pending}>
                Personalizar preferências
              </button>
            </div>
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
          </div>
        </section>
      )}

      {preferencesOpen && (
        <div className={styles.scrim}>
          <div
            ref={dialogRef}
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogTitleId}
          >
            <h2 id={dialogTitleId}>Personalizar preferências</h2>
            <p className={styles.lead}>
              As categorias opcionais ficam desligadas até que as active. A escolha vale neste navegador
              {policy ? ` durante ${policy.ttlDays} dias` : ''}.
              {policy?.rules.jurisdictionLabel
                ? ` Jurisdição detectada: ${policy.rules.jurisdictionLabel}.`
                : ''}
            </p>
            <ul className={styles.categories}>
              {(categories.length ? categories : FALLBACK_CATEGORIES).map((category) => {
                const essential = category.isEssential || category.slug === 'necessary'
                const checked = essential ? true : draft[category.slug as keyof ConsentChoices] === true
                return (
                  <li key={category.slug}>
                    <div className={styles.categoryHead}>
                      <h3>{category.name}</h3>
                      <button
                        type="button"
                        role="switch"
                        className={checked ? styles.switchOn : styles.switch}
                        aria-checked={checked}
                        aria-label={category.name}
                        disabled={essential}
                        onClick={() => {
                          if (essential) return
                          const slug = category.slug as keyof ConsentChoices
                          setDraft((current) => ({ ...current, [slug]: !current[slug] }))
                        }}
                      >
                        <span className={styles.knob} />
                        <span className={styles.switchText}>{essential ? 'Sempre activos' : checked ? 'Activo' : 'Inactivo'}</span>
                      </button>
                    </div>
                    <p>{category.description}</p>
                    <p>
                      <strong>Finalidade.</strong> {category.purpose}
                    </p>
                    <p>
                      <strong>Exemplos.</strong> {category.examples}
                    </p>
                  </li>
                )
              })}
            </ul>
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
            <div className={styles.dialogActions}>
              <button type="button" className={styles.choice} disabled={pending} onClick={() => void save('custom', draft)}>
                Guardar minhas preferências
              </button>
              <button type="button" className={styles.choice} disabled={pending} onClick={() => void save('accept_all')}>
                Aceitar todos
              </button>
              <button
                type="button"
                className={styles.choice}
                disabled={pending}
                onClick={() => void save('reject_optional')}
              >
                Rejeitar não essenciais
              </button>
              <button type="button" className={styles.textButton} onClick={closePreferences}>
                Voltar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

const FALLBACK_CATEGORIES = [
  {
    slug: 'necessary',
    name: 'Necessários',
    description: 'Indispensáveis para segurança e para memorizar esta escolha.',
    purpose: 'Sessão da redacção e registo local da decisão.',
    examples: 'Cookie de sessão e identificador local.',
    isEssential: true,
  },
  {
    slug: 'preferences',
    name: 'Preferências',
    description: 'Memorizam escolhas de apresentação.',
    purpose: 'Idioma, tema ou outras preferências, quando existirem.',
    examples: 'Nenhum serviço activo neste momento.',
    isEssential: false,
  },
  {
    slug: 'analytics',
    name: 'Estatísticas',
    description: 'Ajudam a compreender a utilização do portal.',
    purpose: 'Medir páginas consultadas, de forma agregada.',
    examples: 'Medição interna, apenas depois da autorização.',
    isEssential: false,
  },
  {
    slug: 'marketing',
    name: 'Marketing',
    description: 'Medem campanhas e conteúdos de terceiros.',
    purpose: 'Publicidade e leitores de vídeo incorporados.',
    examples: 'YouTube, Vimeo ou pixels, se forem autorizados.',
    isEssential: false,
  },
  {
    slug: 'personalization',
    name: 'Personalização',
    description: 'Adaptam conteúdos aos interesses do visitante.',
    purpose: 'Recomendações, quando essa função existir.',
    examples: 'Nenhum serviço activo neste momento.',
    isEssential: false,
  },
]
