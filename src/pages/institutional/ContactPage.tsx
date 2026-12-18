import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { Seo } from '@/components/seo/Seo'
import styles from './ContactPage.module.css'

interface FormState {
  name: string
  email: string
  subject: string
  message: string
}

const initial: FormState = { name: '', email: '', subject: '', message: '' }

export function ContactPage() {
  const [form, setForm] = useState<FormState>(initial)
  const [errors, setErrors] = useState<Partial<FormState>>({})
  const [submitted, setSubmitted] = useState(false)

  function validate(values: FormState) {
    const next: Partial<FormState> = {}
    if (!values.name.trim()) next.name = 'Indique o seu nome.'
    if (!values.email.trim()) next.email = 'Indique o seu e-mail.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      next.email = 'Introduza um e-mail válido.'
    }
    if (!values.subject.trim()) next.subject = 'Indique o assunto.'
    if (!values.message.trim() || values.message.trim().length < 20) {
      next.message = 'A mensagem deve ter pelo menos 20 caracteres.'
    }
    return next
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next = validate(form)
    setErrors(next)
    if (Object.keys(next).length) return
    setSubmitted(true)
  }

  return (
    <>
      <Seo
        title="Contactos"
        description="Contacte a redacção do Kwanza News."
        path="/contactos"
      />
      <div className="container page-shell">
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: 'Contactos' },
          ]}
        />
        <h1 className="page-title">Contactos</h1>
        <p className="page-lead">
          Utilize o formulário para contactar a redacção. Os dados são validados neste
          formulário. A recepção electrónica destas mensagens ainda não está ligada; as
          opiniões enviadas em <Link to="/opiniao">Opinião</Link> chegam à área de gestão.
        </p>

        {submitted ? (
          <div className={styles.success} role="status">
            A mensagem foi validada neste dispositivo. Este formulário ainda não envia o
            texto para a redacção.
          </div>
        ) : (
          <form className={styles.form} onSubmit={onSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="contact-name">Nome</label>
              <input
                id="contact-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && <p className={styles.error}>{errors.name}</p>}
            </div>
            <div className={styles.field}>
              <label htmlFor="contact-email">E-mail</label>
              <input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && <p className={styles.error}>{errors.email}</p>}
            </div>
            <div className={styles.field}>
              <label htmlFor="contact-subject">Assunto</label>
              <input
                id="contact-subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                aria-invalid={Boolean(errors.subject)}
              />
              {errors.subject && <p className={styles.error}>{errors.subject}</p>}
            </div>
            <div className={styles.field}>
              <label htmlFor="contact-message">Mensagem</label>
              <textarea
                id="contact-message"
                rows={6}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                aria-invalid={Boolean(errors.message)}
              />
              {errors.message && <p className={styles.error}>{errors.message}</p>}
            </div>
            <button type="submit" className="btn btn--primary">
              Enviar mensagem
            </button>
          </form>
        )}
      </div>
    </>
  )
}
