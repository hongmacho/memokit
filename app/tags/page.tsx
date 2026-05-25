'use client'

import { useEffect, useState } from 'react'

interface TagWithCount {
  id: string
  name: string
  color: string
  count: number
}

export default function TagsPage() {
  const [tags, setTags] = useState<TagWithCount[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState('#6366f1')
  const [creating, setCreating] = useState(false)

  const fetchTags = () => {
    fetch('/api/tags')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setTags(json.data)
        } else {
          setError(json.error || 'Failed to load tags')
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchTags()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)

    try {
      const res = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTagName, color: newTagColor }),
      })

      const json = await res.json()

      if (json.success) {
        setNewTagName('')
        setNewTagColor('#6366f1')
        fetchTags()
      } else {
        setError(json.error || 'Failed to create tag')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create tag')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (tagId: string) => {
    if (!window.confirm('Delete this tag?')) return

    try {
      const res = await fetch(`/api/tags/${tagId}`, { method: 'DELETE' })
      const json = await res.json()

      if (json.success) {
        fetchTags()
      } else {
        setError(json.error || 'Failed to delete tag')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete tag')
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold mb-8">Tags</h2>

      <form onSubmit={handleCreate} className="mb-8 bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Create New Tag</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tag Name</label>
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="e.g., Work, Personal, Important"
              required
              className="w-full px-4 py-2 border border-gray-200 rounded focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
            <div className="flex gap-2 items-center">
              <input
                type="color"
                value={newTagColor}
                onChange={(e) => setNewTagColor(e.target.value)}
                className="h-10 w-16 border border-gray-200 rounded cursor-pointer"
              />
              <span className="text-sm text-gray-600">{newTagColor}</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={creating || !newTagName}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
          >
            {creating ? 'Creating...' : 'Create Tag'}
          </button>
        </div>
      </form>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>
      )}

      {loading && <div className="text-center py-12">Loading...</div>}

      {!loading && tags.length === 0 && (
        <div className="text-center py-12 text-gray-500">No tags yet. Create one above!</div>
      )}

      {!loading && tags.length > 0 && (
        <div className="space-y-3">
          {tags.map((tag) => (
            <div key={tag.id} className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-6 h-6 rounded"
                  style={{ backgroundColor: tag.color }}
                />
                <div>
                  <div className="font-semibold text-gray-900">{tag.name}</div>
                  <div className="text-sm text-gray-500">{tag.count} note{tag.count !== 1 ? 's' : ''}</div>
                </div>
              </div>
              <button
                onClick={() => handleDelete(tag.id)}
                className="text-red-600 hover:text-red-700 font-medium text-sm"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
