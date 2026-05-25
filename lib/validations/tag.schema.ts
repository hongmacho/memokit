import { z } from 'zod'

export const tagCreateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50, 'Name must be 50 characters or less'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid hex color').default('#6366f1'),
})

export type TagCreateInput = z.infer<typeof tagCreateSchema>
