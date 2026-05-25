import { NextResponse } from 'next/server'
import { noteRepository } from '@/repositories/note.repository'
import { tagRepository } from '@/repositories/tag.repository'

interface DashboardResponse {
  stats: { total: number; pinned: number; tags: number }
  recentNotes: Array<{ id: string; title: string; updatedAt: number }>
  tagsWithCount: Array<{ id: string; name: string; color: string; count: number }>
}

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export async function GET() {
  try {
    const stats = noteRepository.getStats()
    const tagsWithCount = tagRepository.getWithCount()

    // Get all notes, sort by updatedAt desc, take first 5
    const allNotes = noteRepository.findAll()
    const recentNotes = allNotes
      .sort((a, b) => (b.updatedAt as number) - (a.updatedAt as number))
      .slice(0, 5)
      .map((note) => ({
        id: note.id,
        title: note.title,
        updatedAt: note.updatedAt as number,
      }))

    const data: DashboardResponse = {
      stats: {
        total: stats.total,
        pinned: stats.pinned,
        tags: tagsWithCount.length,
      },
      recentNotes,
      tagsWithCount,
    }

    return NextResponse.json({ success: true, data } as ApiResponse<DashboardResponse>)
  } catch (error) {
    console.error('Error fetching dashboard:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch dashboard' } as ApiResponse<null>,
      { status: 500 }
    )
  }
}
