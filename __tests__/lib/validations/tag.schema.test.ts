import { tagCreateSchema } from '@/lib/validations/tag.schema'

describe('tagCreateSchema', () => {
  test('validates correct tag data', () => {
    const data = {
      name: 'Work',
      color: '#ff0000',
    }
    const result = tagCreateSchema.parse(data)
    expect(result.name).toBe('Work')
    expect(result.color).toBe('#ff0000')
  })

  test('requires name field', () => {
    const data = {
      color: '#ff0000',
    }
    expect(() => tagCreateSchema.parse(data)).toThrow()
  })

  test('enforces name min length of 1', () => {
    const data = {
      name: '',
      color: '#ff0000',
    }
    expect(() => tagCreateSchema.parse(data)).toThrow()
  })

  test('enforces name max length of 50', () => {
    const data = {
      name: 'a'.repeat(51),
      color: '#ff0000',
    }
    expect(() => tagCreateSchema.parse(data)).toThrow()
  })

  test('allows max length name of 50', () => {
    const data = {
      name: 'a'.repeat(50),
      color: '#ff0000',
    }
    const result = tagCreateSchema.parse(data)
    expect(result.name).toHaveLength(50)
  })

  test('validates hex color format', () => {
    const validColors = ['#000000', '#ffffff', '#6366f1', '#FF00FF', '#123abc']
    validColors.forEach((color) => {
      const data = { name: 'Test', color }
      const result = tagCreateSchema.parse(data)
      expect(result.color).toBe(color)
    })
  })

  test('rejects invalid hex color format', () => {
    const invalidColors = ['red', '#gg0000', '123456', '#12345', 'rgb(255,0,0)']
    invalidColors.forEach((color) => {
      const data = { name: 'Test', color }
      expect(() => tagCreateSchema.parse(data)).toThrow()
    })
  })

  test('defaults color to #6366f1 when not provided', () => {
    const data = {
      name: 'Important',
    }
    const result = tagCreateSchema.parse(data)
    expect(result.color).toBe('#6366f1')
  })

  test('allows uppercase hex values', () => {
    const data = {
      name: 'Personal',
      color: '#FF5733',
    }
    const result = tagCreateSchema.parse(data)
    expect(result.color).toBe('#FF5733')
  })

  test('allows mixed case hex values', () => {
    const data = {
      name: 'Urgent',
      color: '#aB12Cd',
    }
    const result = tagCreateSchema.parse(data)
    expect(result.color).toBe('#aB12Cd')
  })

  test('rejects color with only 5 hex digits', () => {
    const data = {
      name: 'Test',
      color: '#12345',
    }
    expect(() => tagCreateSchema.parse(data)).toThrow()
  })

  test('rejects color with 7 hex digits', () => {
    const data = {
      name: 'Test',
      color: '#1234567',
    }
    expect(() => tagCreateSchema.parse(data)).toThrow()
  })

  test('trims whitespace from name', () => {
    const data = {
      name: '  Test  ',
      color: '#ff0000',
    }
    const result = tagCreateSchema.parse(data)
    expect(result.name).toBe('Test')
  })

  test('accepts common tag names', () => {
    const commonNames = ['Work', 'Personal', 'Important', 'Todo', 'Reading']
    commonNames.forEach((name) => {
      const data = { name, color: '#6366f1' }
      const result = tagCreateSchema.parse(data)
      expect(result.name).toBe(name)
    })
  })
})
