import { useState } from 'react'
import type { ImgHTMLAttributes } from 'react'
import { useDelayedPending } from '@/lib/useDelayedPending'
import styles from '@/components/skeleton/skeleton.module.css'

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  /** Imagem acima da dobra: sem lazy loading. */
  priority?: boolean
}

/**
 * Reserva o espaço da imagem, mostra shimmer só se o carregamento demorar
 * e retira-o quando a imagem está pronta ou falha.
 */
export function TrackedImage({
  priority = false,
  className,
  alt = '',
  onLoad,
  onError,
  src,
  ...rest
}: Props) {
  const srcKey = typeof src === 'string' ? src : ''
  const [settled, setSettled] = useState<{ src: string; phase: 'ready' | 'error' } | null>(null)
  const phase = settled?.src === srcKey ? settled.phase : 'loading'
  const shimmer = useDelayedPending(phase === 'loading')

  function mark(next: 'ready' | 'error') {
    setSettled((current) =>
      current?.src === srcKey && current.phase === next ? current : { src: srcKey, phase: next },
    )
  }

  return (
    <span className={styles.frame}>
      {phase === 'loading' && shimmer && (
        <span className={`${styles.bone} ${styles.shimmer} ${styles.fill}`} aria-hidden="true" />
      )}
      {phase === 'error' && <span className={styles.fallback} aria-hidden="true" />}
      <img
        {...rest}
        src={src}
        alt={alt}
        className={`${styles.fillImg} ${className ?? ''}`}
        style={phase === 'error' ? { display: 'none' } : undefined}
        loading={priority ? 'eager' : rest.loading ?? 'lazy'}
        decoding="async"
        {...(priority ? { fetchPriority: 'high' as const } : {})}
        ref={(node) => {
          if (!node || !srcKey) return
          if (node.complete && node.naturalWidth > 0) mark('ready')
          else if (node.complete) mark('error')
        }}
        onLoad={(event) => {
          mark('ready')
          onLoad?.(event)
        }}
        onError={(event) => {
          mark('error')
          onError?.(event)
        }}
      />
    </span>
  )
}
