import { useContentMode } from '@/lib/useContentMode'

/** Aviso quando o portal recorre a conteúdo local porque a API não respondeu. */
export function DemoNotice() {
  const { source } = useContentMode()
  if (source !== 'demo') return null
  return (
    <div className="container">
      <div className="demo-banner demo-banner--site" role="status">
        Sem ligação à API — a apresentar conteúdo de demonstração.
      </div>
    </div>
  )
}
