const months = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

const LUANDA = 'Africa/Luanda'

function parts(iso: string, options: Intl.DateTimeFormatOptions) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('pt-PT', { timeZone: LUANDA, ...options }).formatToParts(date)
}

function part(list: Intl.DateTimeFormatPart[] | null, type: Intl.DateTimeFormatPartTypes) {
  return list?.find((item) => item.type === type)?.value ?? ''
}

export function formatShortDate(iso: string): string {
  const list = parts(iso, { day: '2-digit', month: '2-digit', year: 'numeric' })
  if (!list) return ''
  return `${part(list, 'day')}/${part(list, 'month')}/${part(list, 'year')}`
}

export function formatTime(iso: string): string {
  const list = parts(iso, { hour: '2-digit', minute: '2-digit', hour12: false })
  if (!list) return ''
  return `${part(list, 'hour')}:${part(list, 'minute')}`
}

export function formatDateTime(iso: string): string {
  const date = formatShortDate(iso)
  const time = formatTime(iso)
  if (!date) return ''
  return time ? `${date} · ${time}` : date
}

export function formatReadingTime(minutes: number): string {
  return `${minutes} min`
}

export function formatMonthYear(year: number, month: number): string {
  return `${months[month - 1]} de ${year}`
}

/** Data de edição no fuso de Luanda, para a barra de utilidade do portal. */
export function formatEditionDate(date = new Date()): string {
  const label = new Intl.DateTimeFormat('pt-AO', {
    timeZone: LUANDA,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export { months }
