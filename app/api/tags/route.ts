import { NextRequest, NextResponse } from 'next/server'
import { tagRepository } from '@/repositories/tag.repository'
import { tagCreateSchema } from '@/lib/validations/tag.schema'

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export async function GET() {
  try {
    const tags = tagRepository.getWithCount()
    return NextResponse.json({ success: true, data: tags } as ApiResponse<typeof tags>)
  } catch (error) {
    console.error('Error fetching tags:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tags' } as ApiResponse<null>,
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = tagCreateSchema.parse(body)

    const tag = tagRepository.create(validated)

    return NextResponse.json(
      { success: true, data: tag } as ApiResponse<typeof tag>,
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating tag:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create tag' } as ApiResponse<null>,
      { status: 400 }
    )
  }
}
