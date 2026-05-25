import { NextRequest, NextResponse } from 'next/server'
import { noteRepository } from '@/repositories/note.repository'
import { noteCreateSchema } from '@/lib/validations/note.schema'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || undefined
    const tagId = searchParams.get('tagId') || undefined
    const pinned = searchParams.get('pinned') === 'true' || undefined

    const notes = noteRepository.findAllWithTags({
      search: search || undefined,
      tagId: tagId || undefined,
      pinned: pinned === true ? true : undefined,
    })

    return NextResponse.json({
      success: true,
      data: notes,
    } as ApiResponse<typeof notes>)
  } catch (error) {
    console.error('Error fetching notes:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch notes' } as ApiResponse<null>,
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = noteCreateSchema.parse(body)

    const note = noteRepository.create(validated)

    return NextResponse.json(
      { success: true, data: note } as ApiResponse<typeof note>,
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating note:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create note' } as ApiResponse<null>,
      { status: 400 }
    )
  }
}
