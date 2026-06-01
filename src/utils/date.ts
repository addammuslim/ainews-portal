import { format, formatDistanceToNow, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'

export function formatDate(dateString: string): string {
  try {
    const date = parseISO(dateString)
    return format(date, 'd MMMM yyyy', { locale: id })
  } catch {
    return dateString
  }
}

export function formatDateTime(dateString: string): string {
  try {
    const date = parseISO(dateString)
    return format(date, 'd MMMM yyyy, HH:mm', { locale: id })
  } catch {
    return dateString
  }
}

export function timeAgo(dateString: string): string {
  try {
    const date = parseISO(dateString)
    return formatDistanceToNow(date, { addSuffix: true, locale: id })
  } catch {
    return dateString
  }
}

export function toISOString(dateString: string): string {
  try {
    return parseISO(dateString).toISOString()
  } catch {
    return new Date().toISOString()
  }
}
