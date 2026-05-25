import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | number): string {
  if (typeof date === 'number' && date === 0) return ''
  const d = typeof date === 'number' ? new Date(date * 1000) : date
  return d.toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function formatDateTime(date: Date | number): string {
  if (typeof date === 'number' && date === 0) return ''
  const d = typeof date === 'number' ? new Date(date * 1000) : date
  return d.toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  // Ensure the result (including '...') is as close to maxLength as possible, but not exceeding it significantly
  const truncateAt = Math.max(0, maxLength - 3)
  return text.slice(0, truncateAt) + '...'
}
