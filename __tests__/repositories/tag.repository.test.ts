import { TagRepository } from '@/repositories/tag.repository'
import { NoteRepository } from '@/repositories/note.repository'
import { clearDb, getTestDb } from '../helpers/testDb'

describe('TagRepository', () => {
  let repository: TagRepository
  let noteRepository: NoteRepository

  beforeEach(() => {
    clearDb()
    const db = getTestDb()
    repository = new TagRepository(db)
    noteRepository = new NoteRepository(db)
  })

  describe('create', () => {
    test('creates a new tag with generated ID and timestamp', () => {
      const result = repository.create({
        name: 'Work',
        color: '#6366f1',
      })

      expect(result.id).toBeDefined()
      expect(result.name).toBe('Work')
      expect(result.color).toBe('#6366f1')
      expect(result.createdAt).toBeDefined()
    })

    test('generates unique IDs for multiple tags', () => {
      const tag1 = repository.create({ name: 'Tag1', color: '#ff0000' })
      const tag2 = repository.create({ name: 'Tag2', color: '#00ff00' })

      expect(tag1.id).not.toBe(tag2.id)
    })

    test('enforces unique tag names', () => {
      repository.create({ name: 'Duplicate', color: '#ff0000' })
      expect(() => {
        repository.create({ name: 'Duplicate', color: '#00ff00' })
      }).toThrow()
    })

    test('timestamp is in seconds (Unix timestamp)', () => {
      const now = Math.floor(Date.now() / 1000)
      const result = repository.create({
        name: 'Test',
        color: '#6366f1',
      })

      expect(result.createdAt).toBeGreaterThanOrEqual(now - 1)
      expect(result.createdAt).toBeLessThanOrEqual(now + 1)
    })
  })

  describe('findAll', () => {
    test('returns all tags', () => {
      repository.create({ name: 'Work', color: '#ff0000' })
      repository.create({ name: 'Personal', color: '#00ff00' })
      repository.create({ name: 'Important', color: '#0000ff' })

      const result = repository.findAll()
      expect(result).toHaveLength(3)
    })

    test('returns empty array when no tags exist', () => {
      const result = repository.findAll()
      expect(result).toEqual([])
    })

    test('returns tags sorted by creation order', () => {
      const tag1 = repository.create({ name: 'First', color: '#ff0000' })
      const tag2 = repository.create({ name: 'Second', color: '#00ff00' })

      const result = repository.findAll()
      expect(result[0].id).toBe(tag1.id)
      expect(result[1].id).toBe(tag2.id)
    })
  })

  describe('findById', () => {
    test('returns tag by ID', () => {
      const created = repository.create({ name: 'Work', color: '#6366f1' })
      const result = repository.findById(created.id)

      expect(result).not.toBeNull()
      expect(result?.id).toBe(created.id)
      expect(result?.name).toBe('Work')
    })

    test('returns null for non-existent ID', () => {
      const result = repository.findById('non-existent-id')
      expect(result).toBeNull()
    })
  })

  describe('findByNoteId', () => {
    test('returns all tags associated with a note', () => {
      const note = noteRepository.create({ title: 'Test', content: '' })
      const tag1 = repository.create({ name: 'Tag1', color: '#ff0000' })
      const tag2 = repository.create({ name: 'Tag2', color: '#00ff00' })

      repository.addToNote(note.id, tag1.id)
      repository.addToNote(note.id, tag2.id)

      const result = repository.findByNoteId(note.id)
      expect(result).toHaveLength(2)
      expect(result.map((t) => t.id)).toContain(tag1.id)
      expect(result.map((t) => t.id)).toContain(tag2.id)
    })

    test('returns empty array for note with no tags', () => {
      const note = noteRepository.create({ title: 'Test', content: '' })
      const result = repository.findByNoteId(note.id)
      expect(result).toEqual([])
    })

    test('returns empty array for non-existent note', () => {
      const result = repository.findByNoteId('non-existent')
      expect(result).toEqual([])
    })
  })

  describe('addToNote', () => {
    test('adds a tag to a note', () => {
      const note = noteRepository.create({ title: 'Test', content: '' })
      const tag = repository.create({ name: 'Work', color: '#6366f1' })

      repository.addToNote(note.id, tag.id)

      const tags = repository.findByNoteId(note.id)
      expect(tags).toHaveLength(1)
      expect(tags[0].id).toBe(tag.id)
    })

    test('adds multiple tags to a note', () => {
      const note = noteRepository.create({ title: 'Test', content: '' })
      const tag1 = repository.create({ name: 'Tag1', color: '#ff0000' })
      const tag2 = repository.create({ name: 'Tag2', color: '#00ff00' })

      repository.addToNote(note.id, tag1.id)
      repository.addToNote(note.id, tag2.id)

      const tags = repository.findByNoteId(note.id)
      expect(tags).toHaveLength(2)
    })

    test('prevents duplicate tag on same note', () => {
      const note = noteRepository.create({ title: 'Test', content: '' })
      const tag = repository.create({ name: 'Work', color: '#6366f1' })

      repository.addToNote(note.id, tag.id)
      expect(() => {
        repository.addToNote(note.id, tag.id)
      }).toThrow()
    })
  })

  describe('removeFromNote', () => {
    test('removes a tag from a note', () => {
      const note = noteRepository.create({ title: 'Test', content: '' })
      const tag = repository.create({ name: 'Work', color: '#6366f1' })

      repository.addToNote(note.id, tag.id)
      repository.removeFromNote(note.id, tag.id)

      const tags = repository.findByNoteId(note.id)
      expect(tags).toHaveLength(0)
    })

    test('removes one tag while keeping others', () => {
      const note = noteRepository.create({ title: 'Test', content: '' })
      const tag1 = repository.create({ name: 'Tag1', color: '#ff0000' })
      const tag2 = repository.create({ name: 'Tag2', color: '#00ff00' })

      repository.addToNote(note.id, tag1.id)
      repository.addToNote(note.id, tag2.id)
      repository.removeFromNote(note.id, tag1.id)

      const tags = repository.findByNoteId(note.id)
      expect(tags).toHaveLength(1)
      expect(tags[0].id).toBe(tag2.id)
    })

    test('returns false when removing non-existent tag from note', () => {
      const note = noteRepository.create({ title: 'Test', content: '' })
      const tag = repository.create({ name: 'Work', color: '#6366f1' })

      const result = repository.removeFromNote(note.id, tag.id)
      expect(result).toBe(false)
    })
  })

  describe('delete', () => {
    test('deletes a tag', () => {
      const tag = repository.create({ name: 'Work', color: '#6366f1' })
      const deleted = repository.delete(tag.id)

      expect(deleted).toBe(true)
      expect(repository.findById(tag.id)).toBeNull()
    })

    test('returns false for non-existent tag', () => {
      const deleted = repository.delete('non-existent')
      expect(deleted).toBe(false)
    })

    test('cascades delete to noteTags association', () => {
      const note = noteRepository.create({ title: 'Test', content: '' })
      const tag = repository.create({ name: 'Work', color: '#6366f1' })

      repository.addToNote(note.id, tag.id)
      repository.delete(tag.id)

      const tags = repository.findByNoteId(note.id)
      expect(tags).toHaveLength(0)
    })
  })

  describe('getWithCount', () => {
    test('returns tags with note count', () => {
      const tag1 = repository.create({ name: 'Tag1', color: '#ff0000' })
      const tag2 = repository.create({ name: 'Tag2', color: '#00ff00' })

      const note1 = noteRepository.create({ title: 'Note1', content: '' })
      const note2 = noteRepository.create({ title: 'Note2', content: '' })

      repository.addToNote(note1.id, tag1.id)
      repository.addToNote(note1.id, tag2.id)
      repository.addToNote(note2.id, tag1.id)

      const result = repository.getWithCount()

      const tag1Result = result.find((t) => t.id === tag1.id)
      const tag2Result = result.find((t) => t.id === tag2.id)

      expect(tag1Result?.count).toBe(2)
      expect(tag2Result?.count).toBe(1)
    })

    test('returns tags with zero count for unused tags', () => {
      const tag = repository.create({ name: 'Unused', color: '#6366f1' })
      const result = repository.getWithCount()

      expect(result).toHaveLength(1)
      expect(result[0].count).toBe(0)
    })

    test('returns empty array when no tags exist', () => {
      const result = repository.getWithCount()
      expect(result).toEqual([])
    })
  })
})
