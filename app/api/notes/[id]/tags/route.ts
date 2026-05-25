import { NextRequest, NextResponse } from 'next/server'
import { tagRepository } from '@/repositories/tag.repository'
import { noteRepository } from '@/repositories/note.repository'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { tagId } = body

    if (!tagId) {
      return NextResponse.json(
        { success: false, error: 'tagId is required' } as ApiResponse<null>,
        { status: 400 }
      )
    }

    const note = noteRepository.findById(id)
    if (!note) {
      return NextResponse.json(
        { success: false, error: 'Note not found' } as ApiResponse<null>,
        { status: 404 }
      )
    }

    const tag = tagRepository.findById(tagId)
    if (!tag) {
      return NextResponse.json(
        { success: false, error: 'Tag not found' } as ApiResponse<null>,
        { status: 404 }
      )
    }

    tagRepository.addToNote(id, tagId)

    const updatedNote = noteRepository.findWithTags(id)
    return NextResponse.json({ success: true, data: updatedNote } as ApiResponse<typeof updatedNote>)
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to add tag' } as ApiResponse<null>,
      { status: 500 }
    )
  }
}
