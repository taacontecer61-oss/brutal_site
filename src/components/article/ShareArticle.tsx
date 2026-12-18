import { useState } from 'react'
import { Check, Copy, Share2 } from 'lucide-react'
import styles from './ShareArticle.module.css'

interface Props {
  title: string
  url: string
}

export function ShareArticle({ title, url }: Props) {
  const [copied, setCopied] = useState(false)

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
        return
      } catch {
        /* utilizador cancelou ou partilha indisponível */
      }
    }
    await copy()
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className={styles.wrap}>
      <button type="button" className={styles.btn} onClick={share}>
        <Share2 size={16} aria-hidden="true" />
        Partilhar
      </button>
      <button type="button" className={styles.btn} onClick={copy}>
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {copied ? 'Copiado' : 'Copiar ligação'}
      </button>
    </div>
  )
}
