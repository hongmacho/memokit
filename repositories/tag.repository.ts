import { db, type DB } from '@/db'
import { tags, noteTags, notes } from '@/db/schema'
import { eq, inArray, and } from 'drizzle-orm'
import type { Tag } from '@/db/schema'

interface CreateTagData {
  name: string
  color?: string
}

interface TagWithCount extends Tag {
  count: number
}

export class TagRepository {
  constructor(private database: DB = db) {}

  create(data: CreateTagData): Tag {
    const id = crypto.randomUUID()
    const now = Math.floor(Date.now() / 1000)

    this.database
      .insert(tags)
      .values({
        id,
        name: data.name,
        color: data.color || '#6366f1',
        createdAt: now,
      })
      .run()

    const result = this.findById(id)
    if (!result) throw new Error('Failed to create tag')
    return result
  }

  findAll(): Tag[] {
    return this.database.select().from(tags).all()
  }

  findById(id: string): Tag | null {
    return this.database
      .select()
      .from(tags)
      .where(eq(tags.id, id))
      .get() ?? null
  }

  findByNoteId(noteId: string): Tag[] {
    const noteTagsData = this.database
      .select()
      .from(noteTags)
      .where(eq(noteTags.noteId, noteId))
      .all()

    const tagIds = noteTagsData.map((nt) => nt.tagId)
    if (tagIds.length === 0) return []

    return this.database
      .select()
      .from(tags)
      .where(inArray(tags.id, tagIds))
      .all()
  }

  addToNote(noteId: string, tagId: string): void {
    const existing = this.database
      .select()
      .from(noteTags)
      .where(
        and(
          eq(noteTags.noteId, noteId),
          eq(noteTags.tagId, tagId)
        )
      )
      .get()

    if (existing) {
      throw new Error('Tag already added to this note')
    }

    this.database
      .insert(noteTags)
      .values({ noteId, tagId })
      .run()
  }

  removeFromNote(noteId: string, tagId: string): boolean {
    const noteTag = this.database
      .select()
      .from(noteTags)
      .where(
        and(
          eq(noteTags.noteId, noteId),
          eq(noteTags.tagId, tagId)
        )
      )
      .get()

    if (!noteTag) return false

    this.database
      .delete(noteTags)
      .where(
        and(
          eq(noteTags.noteId, noteId),
          eq(noteTags.tagId, tagId)
        )
      )
      .run()

    return true
  }

  delete(id: string): boolean {
    const tag = this.findById(id)
    if (!tag) return false
    this.database.delete(tags).where(eq(tags.id, id)).run()
    return true
  }

  getWithCount(): TagWithCount[] {
    const allTags = this.findAll()

    return allTags.map((tag) => {
      const count = this.database
        .select()
        .from(noteTags)
        .where(eq(noteTags.tagId, tag.id))
        .all().length

      return {
        ...tag,
        count,
      }
    })
  }
}

export const tagRepository = new TagRepository()
