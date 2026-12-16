import { useState } from 'react'
import { useConsent } from '@/lib/consent/ConsentContext'
import { embedProvider, embedUnlocked, unlockEmbed } from '@/lib/consent/scriptGate'
import styles from './ConsentEmbed.module.css'

export function ConsentEmbed({ src, title }: { src: string; title: string }) {
  const { marketingAllowed, disabledGates, openPreferences } = useConsent()
  const provider = embedProvider(src)
  const gate = provider === 'youtube' ? 'youtube-embed' : provider === 'vimeo' ? 'vimeo-embed' : null
  const disabled = gate ? disabledGates.includes(gate) : true
  const [unlocked, setUnlocked] = useState(() => (provider ? embedUnlocked(provider) : false))
  const allowed = !disabled && (marketingAllowed || unlocked)

  if (!provider || disabled) {
    return (
      <div className={styles.placeholder}>
        <p>Esta emissão incorporada está indisponível.</p>
      </div>
    )
  }

  if (!allowed) {
    const name = provider === 'youtube' ? 'YouTube' : 'Vimeo'
    return (
      <div className={styles.placeholder}>
        <p>
          Esta emissão é fornecida pelo {name}. O leitor pode definir cookies no domínio desse serviço.
          O Kwanza News não consegue apagá-los depois.
        </p>
        <div className={styles.actions}>
          <button
            type="button"
            onClick={() => {
              unlockEmbed(provider)
              setUnlocked(true)
            }}
          >
            Carregar esta emissão
          </button>
          <button type="button" onClick={openPreferences}>
            Definições de Cookies
          </button>
        </div>
      </div>
    )
  }

  return (
    <iframe
      src={src}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      loading="lazy"
    />
  )
}
