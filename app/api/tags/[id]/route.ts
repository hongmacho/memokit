import { NextRequest, NextResponse } from 'next/server'
import { tagRepository } from '@/repositories/tag.repository'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const tag = tagRepository.findById(id)

    if (!tag) {
      return NextResponse.json(
        { success: false, error: 'Tag not found' } as ApiResponse<null>,
        { status: 404 }
      )
    }

    tagRepository.delete(id)

    return NextResponse.json({ success: true, data: { id } } as ApiResponse<{ id: string }>)
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to delete tag' } as ApiResponse<null>,
      { status: 500 }
    )
  }
}
