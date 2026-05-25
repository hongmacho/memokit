'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { truncate } from '@/lib/utils'

interface NoteWithTags {
  id: string
  title: string
  content: string
  isPinned: boolean
  createdAt: number
  updatedAt: number
  tags: Array<{ id: string; name: string; color: string }>
}

export default function NotesPage() {
  const [notes, setNotes] = useState<NoteWithTags[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [filterTagId, setFilterTagId] = useState('')

  const fetchNotes = (searchTerm?: string, tagId?: string) => {
    const params = new URLSearchParams()
    if (searchTerm) params.append('search', searchTerm)
    if (tagId) params.append('tagId', tagId)

    fetch(`/api/notes?${params}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setNotes(json.data)
        } else {
          setError(json.error || 'Failed to load notes')
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchNotes(search || undefined, filterTagId || undefined)
  }, [])

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearch(value)
    fetchNotes(value || undefined, filterTagId || undefined)
  }

  const pinnedNotes = notes.filter((n) => n.isPinned)
  const unpinnedNotes = notes.filter((n) => !n.isPinned)

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <h2 className="text-3xl font-bold">Notes</h2>
        <Link
          href="/notes/new"
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
        >
          New Note
        </Link>
      </div>

      <div className="mb-6 space-y-4">
        <input
          type="text"
          placeholder="Search notes..."
          value={search}
          onChange={handleSearch}
          className="w-full px-4 py-2 border border-gray-200 rounded focus:outline-none focus:border-indigo-500"
        />
      </div>

      {loading && <div className="text-center py-12">Loading...</div>}
      {error && <div className="text-center py-12 text-red-600">Error: {error}</div>}

      {!loading && !error && (
        <>
          {pinnedNotes.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4 text-yellow-600">Pinned</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pinnedNotes.map((note) => (
                  <Link
                    key={note.id}
                    href={`/notes/${note.id}`}
                    className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 hover:shadow-md transition"
                  >
                    <h4 className="font-semibold text-gray-900 mb-2">{note.title}</h4>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-3">
                      {truncate(note.content || 'No content', 100)}
                    </p>
                    {note.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {note.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag.id}
                            className="text-xs px-2 py-1 rounded text-white"
                            style={{ backgroundColor: tag.color }}
                          >
                            {tag.name}
                          </span>
                        ))}
                        {note.tags.length > 2 && (
                          <span className="text-xs text-gray-500">+{note.tags.length - 2}</span>
                        )}
                      </div>
                    )}
                    <div className="text-xs text-gray-500">
                      {new Date(note.updatedAt * 1000).toLocaleDateString()}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {unpinnedNotes.length > 0 && (
            <div>
              {pinnedNotes.length > 0 && <h3 className="text-lg font-semibold mb-4">All Notes</h3>}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {unpinnedNotes.map((note) => (
                  <Link
                    key={note.id}
                    href={`/notes/${note.id}`}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                  >
                    <h4 className="font-semibold text-gray-900 mb-2">{note.title}</h4>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-3">
                      {truncate(note.content || 'No content', 100)}
                    </p>
                    {note.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {note.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag.id}
                            className="text-xs px-2 py-1 rounded text-white"
                            style={{ backgroundColor: tag.color }}
                          >
                            {tag.name}
                          </span>
                        ))}
                        {note.tags.length > 2 && (
                          <span className="text-xs text-gray-500">+{note.tags.length - 2}</span>
                        )}
                      </div>
                    )}
                    <div className="text-xs text-gray-500">
                      {new Date(note.updatedAt * 1000).toLocaleDateString()}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {notes.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No notes found. <Link href="/notes/new" className="text-indigo-600 hover:underline">Create one</Link>
            </div>
          )}
        </>
      )}
    </div>
  )
}
