import { useSyncExternalStore } from 'react'
import {
  getContentMode,
  subscribeContentMode,
  type ContentMode,
} from '@/services/content'

/** Indica se o conteúdo apresentado vem da API ou do fallback de demonstração. */
export function useContentMode(): ContentMode {
  return useSyncExternalStore(subscribeContentMode, getContentMode, getContentMode)
}

export function useIsDemo(): boolean {
  return useContentMode().source === 'demo'
}
