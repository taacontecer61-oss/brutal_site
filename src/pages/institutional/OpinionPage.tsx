import { useState, type FormEvent } from 'react'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { Seo } from '@/components/seo/Seo'
import { ApiError, apiJson } from '@/lib/api'
import styles from './ContactPage.module.css'

interface FormState {
  name: string
  email: string
  subject: string
  message: string
}

const initial: FormState = { name: '', email: '', subject: '', message: '' }

export function OpinionPage() {
  const [form, setForm] = useState<FormState>(initial)
  const [errors, setErrors] = useState<Partial<FormState>>({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  function validate(values: FormState) {
    const next: Partial<FormState> = {}
    if (!values.name.trim() || values.name.trim().length < 2) {
      next.name = 'Indique o seu nome.'
    }
    if (!values.email.trim()) next.email = 'Indique o seu e-mail.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      next.email = 'Introduza um e-mail válido.'
    }
    if (!values.subject.trim() || values.subject.trim().length < 3) {
      next.subject = 'Indique o assunto.'
    }
    if (!values.message.trim() || values.message.trim().length < 20) {
      next.message = 'A opinião deve ter pelo menos 20 caracteres.'
    }
    return next
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next = validate(form)
    setErrors(next)
    setSubmitError('')
    if (Object.keys(next).length) return

    setSubmitting(true)
    try {
      await apiJson<{ id: string }>('/api/public/opinions', 'POST', {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        body: form.message.trim(),
      })
      setSubmitted(true)
      setForm(initial)
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) {
        setSubmitError('Demasiados envios. Aguarde um minuto e tente novamente.')
      } else if (error instanceof ApiError) {
        setSubmitError(error.message || 'Não foi possível enviar a opinião.')
      } else {
        setSubmitError('Não foi possível contactar o servidor. Tente novamente.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Seo
        title="Opinião"
        description="Partilhe a sua opinião com a redacção do Kwanza News."
        path="/opiniao"
      />
      <div className="container page-shell">
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: 'Opinião' },
          ]}
        />
        <h1 className="page-title">Opinião</h1>
        <p className="page-lead">
          Envie a sua opinião à redacção. A mensagem chega directamente à equipa de
          gestão e será analisada pela redacção.
        </p>

        {submitted ? (
          <div className={styles.success} role="status">
            Obrigado. A sua opinião foi recebida e já está disponível na área de
            gestão.
          </div>
        ) : (
          <form className={styles.form} onSubmit={(e) => void onSubmit(e)} noValidate>
            {submitError && (
              <p className={styles.error} role="alert">
                {submitError}
              </p>
            )}
            <div className={styles.field}>
              <label htmlFor="opinion-name">Nome</label>
              <input
                id="opinion-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                aria-invalid={Boolean(errors.name)}
                disabled={submitting}
              />
              {errors.name && <p className={styles.error}>{errors.name}</p>}
            </div>
            <div className={styles.field}>
              <label htmlFor="opinion-email">E-mail</label>
              <input
                id="opinion-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                aria-invalid={Boolean(errors.email)}
                disabled={submitting}
              />
              {errors.email && <p className={styles.error}>{errors.email}</p>}
            </div>
            <div className={styles.field}>
              <label htmlFor="opinion-subject">Assunto</label>
              <input
                id="opinion-subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                aria-invalid={Boolean(errors.subject)}
                disabled={submitting}
              />
              {errors.subject && <p className={styles.error}>{errors.subject}</p>}
            </div>
            <div className={styles.field}>
              <label htmlFor="opinion-message">A sua opinião</label>
              <textarea
                id="opinion-message"
                rows={6}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                aria-invalid={Boolean(errors.message)}
                disabled={submitting}
              />
              {errors.message && <p className={styles.error}>{errors.message}</p>}
            </div>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'A enviar…' : 'Enviar opinião'}
            </button>
          </form>
        )}
      </div>
    </>
  )
}
