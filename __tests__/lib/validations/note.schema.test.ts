import { noteCreateSchema, noteUpdateSchema } from '@/lib/validations/note.schema'

describe('noteCreateSchema', () => {
  test('validates correct note data', () => {
    const data = {
      title: 'Test Note',
      content: 'This is test content',
      isPinned: false,
    }
    const result = noteCreateSchema.parse(data)
    expect(result.title).toBe('Test Note')
    expect(result.content).toBe('This is test content')
    expect(result.isPinned).toBe(false)
  })

  test('requires title field', () => {
    const data = {
      content: 'Content without title',
    }
    expect(() => noteCreateSchema.parse(data)).toThrow()
  })

  test('enforces title min length of 1', () => {
    const data = {
      title: '',
      content: 'Content',
    }
    expect(() => noteCreateSchema.parse(data)).toThrow()
  })

  test('enforces title max length of 200', () => {
    const data = {
      title: 'a'.repeat(201),
      content: 'Content',
    }
    expect(() => noteCreateSchema.parse(data)).toThrow()
  })

  test('allows max length title of 200', () => {
    const data = {
      title: 'a'.repeat(200),
      content: 'Content',
    }
    const result = noteCreateSchema.parse(data)
    expect(result.title).toHaveLength(200)
  })

  test('defaults content to empty string when not provided', () => {
    const data = {
      title: 'Test Note',
    }
    const result = noteCreateSchema.parse(data)
    expect(result.content).toBe('')
  })

  test('defaults isPinned to false when not provided', () => {
    const data = {
      title: 'Test Note',
      content: 'Content',
    }
    const result = noteCreateSchema.parse(data)
    expect(result.isPinned).toBe(false)
  })

  test('accepts isPinned as true', () => {
    const data = {
      title: 'Test Note',
      content: 'Content',
      isPinned: true,
    }
    const result = noteCreateSchema.parse(data)
    expect(result.isPinned).toBe(true)
  })

  test('coerces string isPinned to boolean', () => {
    const data = {
      title: 'Test Note',
      content: 'Content',
      isPinned: 'true',
    }
    const result = noteCreateSchema.parse(data)
    expect(result.isPinned).toBe(true)
  })
})

describe('noteUpdateSchema', () => {
  test('validates partial note data', () => {
    const data = {
      title: 'Updated Title',
    }
    const result = noteUpdateSchema.parse(data)
    expect(result.title).toBe('Updated Title')
  })

  test('allows empty object', () => {
    const data = {}
    const result = noteUpdateSchema.parse(data)
    expect(Object.keys(result)).toHaveLength(0)
  })

  test('validates content field only', () => {
    const data = {
      content: 'Updated content',
    }
    const result = noteUpdateSchema.parse(data)
    expect(result.content).toBe('Updated content')
  })

  test('validates isPinned field only', () => {
    const data = {
      isPinned: true,
    }
    const result = noteUpdateSchema.parse(data)
    expect(result.isPinned).toBe(true)
  })

  test('enforces title max length when provided', () => {
    const data = {
      title: 'a'.repeat(201),
    }
    expect(() => noteUpdateSchema.parse(data)).toThrow()
  })

  test('allows updating all fields', () => {
    const data = {
      title: 'New Title',
      content: 'New content',
      isPinned: true,
    }
    const result = noteUpdateSchema.parse(data)
    expect(result.title).toBe('New Title')
    expect(result.content).toBe('New content')
    expect(result.isPinned).toBe(true)
  })

  test('ignores extra fields', () => {
    const data = {
      title: 'Updated',
      extraField: 'should be ignored',
    }
    const result = noteUpdateSchema.parse(data)
    expect(result).not.toHaveProperty('extraField')
    expect(result.title).toBe('Updated')
  })
})
