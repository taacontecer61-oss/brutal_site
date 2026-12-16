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
  return (
    <div className="container page-shell" role="status" aria-live="polite">
      A carregar…
    </div>
  )
}
