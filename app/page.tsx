'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface DashboardData {
  stats: { total: number; pinned: number; tags: number }
  recentNotes: Array<{ id: string; title: string; updatedAt: number }>
  tagsWithCount: Array<{ id: string; name: string; color: string; count: number }>
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setData(json.data)
        } else {
          setError(json.error || 'Failed to load dashboard')
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (error) {
    return <div className="text-center py-12 text-red-600">Error: {error}</div>
  }

  if (!data) {
    return <div className="text-center py-12">No data</div>
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-6">Dashboard</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-gray-600 text-sm font-medium">Total Notes</div>
            <div className="text-4xl font-bold text-indigo-600 mt-2">{data.stats.total}</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-gray-600 text-sm font-medium">Pinned</div>
            <div className="text-4xl font-bold text-yellow-600 mt-2">{data.stats.pinned}</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-gray-600 text-sm font-medium">Tags</div>
            <div className="text-4xl font-bold text-green-600 mt-2">{data.stats.tags}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h3 className="text-xl font-bold mb-4">Recent Notes</h3>
          {data.recentNotes.length === 0 ? (
            <div className="text-gray-500 text-center py-8">
              No notes yet. <Link href="/notes/new" className="text-indigo-600 hover:underline">Create one</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {data.recentNotes.map((note) => (
                <Link
                  key={note.id}
                  href={`/notes/${note.id}`}
                  className="block p-3 bg-white rounded border border-gray-200 hover:border-indigo-300 hover:shadow-sm transition"
                >
                  <div className="font-medium text-gray-900">{note.title}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(note.updatedAt * 1000).toLocaleDateString()}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-xl font-bold mb-4">Tags</h3>
          {data.tagsWithCount.length === 0 ? (
            <div className="text-gray-500 text-center py-8">
              No tags yet. <Link href="/tags" className="text-indigo-600 hover:underline">Create one</Link>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {data.tagsWithCount.map((tag) => (
                <div
                  key={tag.id}
                  className="px-3 py-1 rounded-full text-sm font-medium text-white"
                  style={{ backgroundColor: tag.color }}
                >
                  {tag.name} ({tag.count})
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
