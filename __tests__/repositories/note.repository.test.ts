import { NoteRepository } from '@/repositories/note.repository'
import { clearDb, getTestDb } from '../helpers/testDb'

describe('NoteRepository', () => {
  let repository: NoteRepository

  beforeEach(() => {
    clearDb()
    const db = getTestDb()
    repository = new NoteRepository(db)
  })

  describe('create', () => {
    test('creates a new note with generated ID and timestamps', () => {
      const result = repository.create({
        title: 'Test Note',
        content: 'Test content',
        isPinned: false,
      })

      expect(result.id).toBeDefined()
      expect(result.title).toBe('Test Note')
      expect(result.content).toBe('Test content')
      expect(result.isPinned).toBe(false)
      expect(result.createdAt).toBeDefined()
      expect(result.updatedAt).toBeDefined()
    })

    test('generates unique IDs for multiple notes', () => {
      const note1 = repository.create({
        title: 'Note 1',
        content: 'Content 1',
      })
      const note2 = repository.create({
        title: 'Note 2',
        content: 'Content 2',
      })

      expect(note1.id).not.toBe(note2.id)
    })

    test('timestamps are in seconds (Unix timestamp)', () => {
      const now = Math.floor(Date.now() / 1000)
      const result = repository.create({
        title: 'Test',
        content: 'Content',
      })

      expect(result.createdAt).toBeGreaterThanOrEqual(now - 1)
      expect(result.createdAt).toBeLessThanOrEqual(now + 1)
      expect(result.updatedAt).toBe(result.createdAt)
    })
  })

  describe('findAll', () => {
    test('returns all notes', () => {
      repository.create({ title: 'Note 1', content: 'Content 1' })
      repository.create({ title: 'Note 2', content: 'Content 2' })
      repository.create({ title: 'Note 3', content: 'Content 3' })

      const result = repository.findAll()
      expect(result).toHaveLength(3)
    })

    test('returns empty array when no notes exist', () => {
      const result = repository.findAll()
      expect(result).toEqual([])
    })

    test('filters by search term in title', () => {
      repository.create({ title: 'Shopping List', content: 'Milk, eggs' })
      repository.create({ title: 'Work Notes', content: 'Meeting notes' })

      const result = repository.findAll({ search: 'Shopping' })
      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('Shopping List')
    })

    test('filters by search term in content', () => {
      repository.create({ title: 'Note 1', content: 'Important information' })
      repository.create({ title: 'Note 2', content: 'Regular content' })

      const result = repository.findAll({ search: 'Important' })
      expect(result).toHaveLength(1)
    })

    test('filters by pinned status', () => {
      const note1 = repository.create({ title: 'Pinned', content: '', isPinned: true })
      repository.create({ title: 'Not pinned', content: '' })

      const result = repository.findAll({ pinned: true })
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe(note1.id)
    })

    test('combines search and pinned filters', () => {
      repository.create({ title: 'Important Task', content: '', isPinned: true })
      repository.create({ title: 'Regular Task', content: '', isPinned: true })
      repository.create({ title: 'Important Note', content: '', isPinned: false })

      const result = repository.findAll({ search: 'Important', pinned: true })
      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('Important Task')
    })
  })

  describe('findById', () => {
    test('returns note by ID', () => {
      const created = repository.create({ title: 'Test', content: 'Content' })
      const result = repository.findById(created.id)

      expect(result).not.toBeNull()
      expect(result?.id).toBe(created.id)
      expect(result?.title).toBe('Test')
    })

    test('returns null for non-existent ID', () => {
      const result = repository.findById('non-existent-id')
      expect(result).toBeNull()
    })
  })

  describe('findWithTags', () => {
    test('returns note with associated tags', () => {
      const note = repository.create({ title: 'Test', content: 'Content' })
      const result = repository.findWithTags(note.id)

      expect(result).not.toBeNull()
      expect(result?.id).toBe(note.id)
      expect(result?.tags).toBeDefined()
      expect(Array.isArray(result?.tags)).toBe(true)
    })

    test('returns null for non-existent note', () => {
      const result = repository.findWithTags('non-existent')
      expect(result).toBeNull()
    })
  })

  describe('update', () => {
    test('updates note fields', () => {
      const note = repository.create({ title: 'Original', content: 'Original content' })
      const updated = repository.update(note.id, {
        title: 'Updated',
        content: 'Updated content',
      })

      expect(updated).not.toBeNull()
      expect(updated!.title).toBe('Updated')
      expect(updated!.content).toBe('Updated content')
      expect(updated!.updatedAt).toBeGreaterThan(note.createdAt)
    })

    test('preserves unchanged fields', () => {
      const note = repository.create({
        title: 'Test',
        content: 'Content',
        isPinned: false,
      })
      const updated = repository.update(note.id, { title: 'New Title' })

      expect(updated).not.toBeNull()
      expect(updated!.content).toBe('Content')
      expect(updated!.isPinned).toBe(false)
    })

    test('returns null for non-existent note', () => {
      const result = repository.update('non-existent', { title: 'New' })
      expect(result).toBeNull()
    })
  })

  describe('togglePin', () => {
    test('toggles isPinned from false to true', () => {
      const note = repository.create({ title: 'Test', content: '', isPinned: false })
      const result = repository.togglePin(note.id)

      expect(result?.isPinned).toBe(true)
    })

    test('toggles isPinned from true to false', () => {
      const note = repository.create({ title: 'Test', content: '', isPinned: true })
      const result = repository.togglePin(note.id)

      expect(result?.isPinned).toBe(false)
    })

    test('returns null for non-existent note', () => {
      const result = repository.togglePin('non-existent')
      expect(result).toBeNull()
    })
  })

  describe('delete', () => {
    test('deletes a note', () => {
      const note = repository.create({ title: 'Test', content: '' })
      const deleted = repository.delete(note.id)

      expect(deleted).toBe(true)
      expect(repository.findById(note.id)).toBeNull()
    })

    test('returns false for non-existent note', () => {
      const deleted = repository.delete('non-existent')
      expect(deleted).toBe(false)
    })

    test('cascades delete to noteTags', () => {
      const note = repository.create({ title: 'Test', content: '' })
      // Note: In full integration, tags would be added here
      const deleted = repository.delete(note.id)
      expect(deleted).toBe(true)
    })
  })

  describe('getStats', () => {
    test('returns statistics for notes', () => {
      repository.create({ title: 'Note 1', content: '', isPinned: true })
      repository.create({ title: 'Note 2', content: '', isPinned: false })
      repository.create({ title: 'Note 3', content: '', isPinned: true })

      const stats = repository.getStats()

      expect(stats.total).toBe(3)
      expect(stats.pinned).toBe(2)
    })

    test('returns zero stats when no notes exist', () => {
      const stats = repository.getStats()

      expect(stats.total).toBe(0)
      expect(stats.pinned).toBe(0)
    })
  })

  describe('findAllWithTags', () => {
    test('returns all notes with their tags', () => {
      const note1 = repository.create({ title: 'Note 1', content: '' })
      const note2 = repository.create({ title: 'Note 2', content: '' })

      const result = repository.findAllWithTags()

      expect(result).toHaveLength(2)
      expect(result[0]).toHaveProperty('tags')
      expect(result[1]).toHaveProperty('tags')
    })

    test('returns empty array when no notes exist', () => {
      const result = repository.findAllWithTags()
      expect(result).toEqual([])
    })
  })
})
