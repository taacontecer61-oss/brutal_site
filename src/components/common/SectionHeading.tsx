import { Link } from 'react-router-dom'

interface Props {
  title: string
  to?: string
  linkLabel?: string
  as?: 'h1' | 'h2' | 'h3'
  id?: string
}

export function SectionHeading({
  title,
  to,
  linkLabel = 'Ver mais →',
  as: Tag = 'h2',
  id,
}: Props) {
  return (
    <div className="section-heading">
      <Tag id={id} className="section-heading__title">
        {title}
      </Tag>
      {to && (
        <Link to={to} className="section-heading__link">
          {linkLabel}
        </Link>
      )}
    </div>
  )
}
