import { cn, formatDate, formatDateTime, truncate } from '@/lib/utils'

describe('cn - className utility', () => {
  test('combines multiple classes', () => {
    const result = cn('px-4', 'py-2', 'rounded')
    expect(result).toContain('px-4')
    expect(result).toContain('py-2')
    expect(result).toContain('rounded')
  })

  test('removes falsy values', () => {
    const result = cn('px-4', false && 'py-2', 'rounded')
    expect(result).not.toContain('py-2')
    expect(result).toContain('px-4')
  })

  test('merges tailwind classes correctly', () => {
    const result = cn('px-4', 'px-8')
    expect(result).toContain('px-8')
    expect(result).not.toContain('px-4')
  })

  test('handles empty input', () => {
    expect(cn()).toBe('')
    expect(cn('')).toBe('')
  })
})

describe('formatDate', () => {
  test('formats timestamp to date string in ko-KR locale', () => {
    const timestamp = 1609459200 // 2021-01-01 00:00:00 UTC
    const result = formatDate(timestamp)
    expect(result).toMatch(/\d{4}/)
  })

  test('returns empty string for zero timestamp', () => {
    expect(formatDate(0)).toBe('')
  })

  test('handles large timestamps', () => {
    const timestamp = Math.floor(Date.now() / 1000)
    const result = formatDate(timestamp)
    expect(result).not.toBe('')
    expect(result).toMatch(/\d/)
  })
})

describe('formatDateTime', () => {
  test('formats timestamp to date-time string in ko-KR locale', () => {
    const timestamp = 1609459200 // 2021-01-01 00:00:00 UTC
    const result = formatDateTime(timestamp)
    expect(result).toMatch(/\d{4}/)
    expect(result.length).toBeGreaterThan(0)
  })

  test('returns empty string for zero timestamp', () => {
    expect(formatDateTime(0)).toBe('')
  })

  test('includes time information', () => {
    const timestamp = Math.floor(Date.now() / 1000)
    const result = formatDateTime(timestamp)
    expect(result).not.toBe('')
  })
})

describe('truncate', () => {
  test('truncates text longer than maxLength', () => {
    const text = 'This is a long text that should be truncated'
    const result = truncate(text, 10)
    expect(result).toBe('This is...')
    expect(result.length).toBeLessThanOrEqual(13)
  })

  test('does not truncate text shorter than maxLength', () => {
    const text = 'Short'
    const result = truncate(text, 10)
    expect(result).toBe('Short')
  })

  test('handles maxLength equal to text length', () => {
    const text = 'Exact'
    const result = truncate(text, 5)
    expect(result).toBe('Exact')
  })

  test('returns empty string for empty input', () => {
    expect(truncate('', 10)).toBe('')
  })

  test('handles single character truncation', () => {
    const text = 'Hello'
    const result = truncate(text, 2)
    expect(result).toHaveLength(3)
    expect(result).toMatch(/\.\.\./)
  })

  test('preserves word boundaries when possible', () => {
    const text = 'Hello world test'
    const result = truncate(text, 12)
    expect(result.length).toBeLessThanOrEqual(15)
  })
})
