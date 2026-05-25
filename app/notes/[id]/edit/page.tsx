'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'

interface NoteWithTags {
  id: string
  title: string
  content: string
  isPinned: boolean
  createdAt: number
  updatedAt: number
  tags: Array<{ id: string; name: string; color: string }>
}

export default function EditNotePage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [note, setNote] = useState<NoteWithTags | null>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/notes/${id}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setNote(json.data)
          setTitle(json.data.title)
          setContent(json.data.content)
        } else {
          setError(json.error || 'Failed to load note')
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content }),
      })

      const json = await res.json()

      if (json.success) {
        router.push(`/notes/${id}`)
      } else {
        setError(json.error || 'Failed to update note')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update note')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (error && !note) {
    return <div className="text-center py-12 text-red-600">Error: {error}</div>
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold mb-8">Edit Note</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            required
            className="w-full px-4 py-2 border border-gray-200 rounded focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Content (Markdown)</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Your note content here..."
            rows={12}
            className="w-full px-4 py-2 border border-gray-200 rounded focus:outline-none focus:border-indigo-500 font-mono text-sm"
          />
        </div>

        {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>}

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={saving}
            className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="border border-gray-200 text-gray-700 px-6 py-2 rounded hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
