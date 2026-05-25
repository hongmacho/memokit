/**
 * Test database setup with in-memory SQLite
 */

import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from '@/db/schema'
import type { DB } from '@/db'

let testDb: DB | null = null
let testSqlite: Database.Database | null = null

/**
 * Get or create an in-memory test database with schema initialized
 */
export function getTestDb() {
  if (!testDb) {
    const sqlite = new Database(':memory:')
    testSqlite = sqlite

    // Enable foreign keys and WAL mode for testing
    sqlite.pragma('foreign_keys = ON')
    sqlite.pragma('journal_mode = WAL')

    testDb = drizzle(sqlite, { schema })

    // Initialize schema
    initializeSchema(sqlite)
  }

  return testDb
}

/**
 * Initialize database schema
 */
function initializeSchema(sqlite: Database.Database) {
  const migrations = [
    // notes table
    `CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT DEFAULT '',
      is_pinned INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )`,

    // tags table
    `CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      color TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )`,

    // noteTags junction table
    `CREATE TABLE IF NOT EXISTS note_tags (
      note_id TEXT NOT NULL,
      tag_id TEXT NOT NULL,
      PRIMARY KEY (note_id, tag_id),
      FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    )`,

    // Create unique index on tags.name
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_tags_name ON tags(name)`,
  ]

  for (const sql of migrations) {
    sqlite.exec(sql)
  }
}

/**
 * Clear all data from test database
 */
export function clearDb() {
  getTestDb()
  if (!testSqlite) throw new Error('Test database not initialized')

  // Delete in order to respect foreign key constraints
  testSqlite.exec('DELETE FROM note_tags')
  testSqlite.exec('DELETE FROM notes')
  testSqlite.exec('DELETE FROM tags')
}

/**
 * Reset test database (clear and reinitialize)
 */
export function resetDb() {
  testDb = null
  testSqlite = null
  getTestDb()
}
