import { useEffect, useState } from 'react'

const DEFAULT_DELAY_MS = 250
const CHAIN_MS = 300

/** Verdadeiro enquanto um skeleton de página está no ecrã, e por pouco tempo depois. */
let chainArmed = false
let chainTimer = 0

/**
 * Só fica verdadeiro se `pending` se mantiver além de `delay`.
 * Respostas rápidas não chegam a mostrar skeleton.
 * Com `chain`, um skeleton que substitui outro já visível aparece de imediato.
 */
export function useDelayedPending(
  pending: boolean,
  delay = DEFAULT_DELAY_MS,
  chain = false,
) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!pending) {
      const id = window.setTimeout(() => setVisible(false), 0)
      return () => window.clearTimeout(id)
    }
    const wait = chain && chainArmed ? 0 : delay
    const id = window.setTimeout(() => setVisible(true), wait)
    return () => window.clearTimeout(id)
  }, [pending, delay, chain])

  useEffect(() => {
    if (!chain || !visible) return
    window.clearTimeout(chainTimer)
    chainArmed = true
    return () => {
      window.clearTimeout(chainTimer)
      chainTimer = window.setTimeout(() => {
        chainArmed = false
      }, CHAIN_MS)
    }
  }, [chain, visible])

  return pending && visible
}
