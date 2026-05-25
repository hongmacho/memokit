import { sqliteTable, text, integer, primaryKey, foreignKey } from 'drizzle-orm/sqlite-core'

export const notes = sqliteTable('notes', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  content: text('content').notNull().default(''),
  isPinned: integer('is_pinned', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
})

export const tags = sqliteTable('tags', {
  id: text('id').primaryKey(),
  name: text('name').notNull().unique(),
  color: text('color').notNull().default('#6366f1'),
  createdAt: integer('created_at').notNull(),
})

export const noteTags = sqliteTable(
  'note_tags',
  {
    noteId: text('note_id').notNull(),
    tagId: text('tag_id').notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.noteId, table.tagId] }),
    fkNotes: foreignKey({
      columns: [table.noteId],
      foreignColumns: [notes.id],
      name: 'fk_note_tags_notes',
    }).onDelete('cascade'),
    fkTags: foreignKey({
      columns: [table.tagId],
      foreignColumns: [tags.id],
      name: 'fk_note_tags_tags',
    }).onDelete('cascade'),
  })
)

export type Note = typeof notes.$inferSelect
export type Tag = typeof tags.$inferSelect
export type NoteTag = typeof noteTags.$inferSelect
