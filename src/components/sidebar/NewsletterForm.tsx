import { useState, type FormEvent } from 'react'
import { Mail } from 'lucide-react'
import styles from './NewsletterForm.module.css'

export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  function validate(value: string) {
    if (!value.trim()) return 'Indique o seu endereço de e-mail.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return 'Introduza um e-mail válido.'
    }
    return ''
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const msg = validate(email)
    setError(msg)
    if (msg) return
    setDone(true)
  }

  return (
    <section className={styles.box} aria-labelledby="newsletter-heading">
      <Mail size={28} aria-hidden="true" className={styles.icon} />
      <h2 id="newsletter-heading" className={styles.title}>
        Receba as principais notícias no seu e-mail
      </h2>
      <p className={styles.lead}>
        Receba os destaques de Angola e do mundo. O envio por e-mail ainda não está activo; o pedido fica registado neste dispositivo.
      </p>
      {done ? (
        <p className={styles.success} role="status">
          Pedido registado neste dispositivo. O envio por e-mail ainda não está activo.
        </p>
      ) : (
        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <label htmlFor="newsletter-email" className="sr-only">
            Endereço de e-mail
          </label>
          <input
            id="newsletter-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (error) setError('')
            }}
            placeholder="O seu e-mail"
            autoComplete="email"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'newsletter-error' : undefined}
          />
          {error && (
            <p id="newsletter-error" className={styles.error} role="alert">
              {error}
            </p>
          )}
          <button type="submit" className={styles.submit}>
            Subscrever
          </button>
        </form>
      )}
    </section>
  )
}
