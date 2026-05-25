import { NextRequest, NextResponse } from 'next/server'
import { noteRepository } from '@/repositories/note.repository'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const note = noteRepository.togglePin(id)

    if (!note) {
      return NextResponse.json(
        { success: false, error: 'Note not found' } as ApiResponse<null>,
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: note } as ApiResponse<typeof note>)
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to toggle pin' } as ApiResponse<null>,
      { status: 500 }
    )
  }
}
