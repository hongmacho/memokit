import { NextRequest, NextResponse } from 'next/server'
import { tagRepository } from '@/repositories/tag.repository'
import { noteRepository } from '@/repositories/note.repository'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; tagId: string }> }
) {
  try {
    const { id, tagId } = await params
    const note = noteRepository.findById(id)
    if (!note) {
      return NextResponse.json(
        { success: false, error: 'Note not found' } as ApiResponse<null>,
        { status: 404 }
      )
    }

    tagRepository.removeFromNote(id, tagId)

    const updatedNote = noteRepository.findWithTags(id)
    return NextResponse.json({ success: true, data: updatedNote } as ApiResponse<typeof updatedNote>)
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to remove tag' } as ApiResponse<null>,
      { status: 500 }
    )
  }
}
