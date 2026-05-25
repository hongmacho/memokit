import { NextRequest, NextResponse } from 'next/server'
import { noteRepository } from '@/repositories/note.repository'
import { noteUpdateSchema } from '@/lib/validations/note.schema'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const note = noteRepository.findWithTags(id)

    if (!note) {
      return NextResponse.json(
        { success: false, error: 'Note not found' } as ApiResponse<null>,
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: note } as ApiResponse<typeof note>)
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch note' } as ApiResponse<null>,
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const validated = noteUpdateSchema.parse(body)

    const note = noteRepository.update(id, validated)

    if (!note) {
      return NextResponse.json(
        { success: false, error: 'Note not found' } as ApiResponse<null>,
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: note } as ApiResponse<typeof note>)
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to update note' } as ApiResponse<null>,
      { status: 400 }
    )
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const note = noteRepository.findById(id)

    if (!note) {
      return NextResponse.json(
        { success: false, error: 'Note not found' } as ApiResponse<null>,
        { status: 404 }
      )
    }

    noteRepository.delete(id)

    return NextResponse.json({ success: true, data: { id } } as ApiResponse<{ id: string }>)
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to delete note' } as ApiResponse<null>,
      { status: 500 }
    )
  }
}
