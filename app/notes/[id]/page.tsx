'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { simpleMarkdown } from '@/lib/markdown'

interface NoteWithTags {
  id: string
  title: string
  content: string
  isPinned: boolean
  createdAt: number
  updatedAt: number
  tags: Array<{ id: string; name: string; color: string }>
}

export default function NotePage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [note, setNote] = useState<NoteWithTags | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/notes/${id}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setNote(json.data)
        } else {
          setError(json.error || 'Failed to load note')
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  const handlePin = async () => {
    if (!note) return
    try {
      const res = await fetch(`/api/notes/${note.id}/pin`, { method: 'POST' })
      const json = await res.json()
      if (json.success) {
        setNote(json.data)
      }
    } catch {
      // pin toggle failed
    }
  }

  const handleDelete = async () => {
    if (!note) return
    if (!window.confirm('Delete this note?')) return

    try {
      const res = await fetch(`/api/notes/${note.id}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        router.push('/notes')
      }
    } catch {
      // delete failed
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (error || !note) {
    return <div className="text-center py-12 text-red-600">Error: {error || 'Note not found'}</div>
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold mb-2">{note.title}</h1>
          <div className="text-sm text-gray-500">
            Updated {new Date(note.updatedAt * 1000).toLocaleString()}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePin}
            className={`px-4 py-2 rounded ${
              note.isPinned
                ? 'bg-yellow-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {note.isPinned ? '📌 Pinned' : '📌 Pin'}
          </button>
          <Link
            href={`/notes/${note.id}/edit`}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Edit
          </Link>
          <button
            onClick={handleDelete}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>

      {note.tags.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {note.tags.map((tag) => (
            <span
              key={tag.id}
              className="px-3 py-1 rounded-full text-sm font-medium text-white"
              style={{ backgroundColor: tag.color }}
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-lg p-8 prose prose-sm max-w-none">
        <div dangerouslySetInnerHTML={{ __html: simpleMarkdown(note.content) }} />
      </div>

      <div className="mt-8">
        <Link href="/notes" className="text-indigo-600 hover:underline">
          ← Back to Notes
        </Link>
      </div>
    </div>
  )
}
