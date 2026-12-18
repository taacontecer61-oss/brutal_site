import { LoadingPage } from '@/components/skeleton/Skeleton'

interface Props {
  error?: boolean
}

/** Estado de carregamento / erro para páginas que dependem de dados assíncronos. */
export function PageStatus({ error = false }: Props) {
  if (error) {
    return (
      <div className="container page-shell">
        <div className="empty-state" role="alert">
          Não foi possível carregar o conteúdo. Tente novamente dentro de instantes.
        </div>
      </div>
    )
  }
  return <LoadingPage label="A carregar o conteúdo" />
}
