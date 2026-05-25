import { db, type DB } from '@/db'
import { notes, noteTags, tags } from '@/db/schema'
import { eq, like, and, inArray } from 'drizzle-orm'
import type { Note, Tag } from '@/db/schema'

interface CreateNoteData {
  title: string
  content?: string
  isPinned?: boolean
}

interface UpdateNoteData {
  title?: string
  content?: string
  isPinned?: boolean
}

interface FindAllOptions {
  search?: string
  tagId?: string
  pinned?: boolean
}

export class NoteRepository {
  constructor(private database: DB = db) {}

  create(data: CreateNoteData): Note {
    const id = crypto.randomUUID()
    const now = Math.floor(Date.now() / 1000)

    this.database
      .insert(notes)
      .values({
        id,
        title: data.title,
        content: data.content || '',
        isPinned: data.isPinned || false,
        createdAt: now,
        updatedAt: now,
      })
      .run()

    const result = this.findById(id)
    if (!result) throw new Error('Failed to create note')
    return result
  }

  findAll(opts?: FindAllOptions): Note[] {
    const allNotes = this.database.select().from(notes).all()

    let results = allNotes

    // Filter by search term
    if (opts?.search) {
      const searchLower = opts.search.toLowerCase()
      results = results.filter(
        (note) =>
          note.title.toLowerCase().includes(searchLower) ||
          note.content.toLowerCase().includes(searchLower)
      )
    }

    // Filter by pinned status
    if (opts?.pinned !== undefined) {
      results = results.filter((note) => note.isPinned === opts.pinned)
    }

    // Filter by tagId if provided
    if (opts?.tagId) {
      return results.filter((note) => {
        const noteTags_ = this.database
          .select()
          .from(noteTags)
          .where(eq(noteTags.noteId, note.id))
          .all()
        return noteTags_.some((nt) => nt.tagId === opts.tagId)
      })
    }

    return results
  }

  findById(id: string): Note | null {
    return this.database
      .select()
      .from(notes)
      .where(eq(notes.id, id))
      .get() ?? null
  }

  findWithTags(id: string): (Note & { tags: Tag[] }) | null {
    const note = this.findById(id)
    if (!note) return null

    const noteTags_ = this.database
      .select()
      .from(noteTags)
      .where(eq(noteTags.noteId, id))
      .all()

    const tagIds = noteTags_.map((nt) => nt.tagId)
    const tagsData = tagIds.length
      ? this.database
          .select()
          .from(tags)
          .where(inArray(tags.id, tagIds))
          .all()
      : []

    return {
      ...note,
      tags: tagsData,
    }
  }

  findAllWithTags(opts?: FindAllOptions): (Note & { tags: Tag[] })[] {
    const noteList = this.findAll(opts)
    return noteList.map((note) => {
      const noteTags_ = this.database
        .select()
        .from(noteTags)
        .where(eq(noteTags.noteId, note.id))
        .all()

      const tagIds = noteTags_.map((nt) => nt.tagId)
      const tagsData = tagIds.length
        ? this.database
            .select()
            .from(tags)
            .where(inArray(tags.id, tagIds))
            .all()
        : []

      return {
        ...note,
        tags: tagsData,
      }
    })
  }

  update(id: string, data: UpdateNoteData): Note | null {
    const note = this.findById(id)
    if (!note) return null

    let now = Math.floor(Date.now() / 1000)
    // Ensure updatedAt is always greater than createdAt
    if (now <= note.createdAt) {
      now = note.createdAt + 1
    }

    this.database
      .update(notes)
      .set({
        title: data.title !== undefined ? data.title : note.title,
        content: data.content !== undefined ? data.content : note.content,
        isPinned: data.isPinned !== undefined ? data.isPinned : note.isPinned,
        updatedAt: now,
      })
      .where(eq(notes.id, id))
      .run()

    return this.findById(id)
  }

  togglePin(id: string): Note | null {
    const note = this.findById(id)
    if (!note) return null

    return this.update(id, { isPinned: !note.isPinned })
  }

  delete(id: string): boolean {
    const note = this.findById(id)
    if (!note) return false
    this.database.delete(notes).where(eq(notes.id, id)).run()
    return true
  }

  getStats(): { total: number; pinned: number } {
    const allNotes = this.database.select().from(notes).all()
    const pinnedNotes = allNotes.filter((n) => n.isPinned)

    return {
      total: allNotes.length,
      pinned: pinnedNotes.length,
    }
  }
}

export const noteRepository = new NoteRepository()
