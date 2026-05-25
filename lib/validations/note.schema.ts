import { z } from 'zod'

export const noteCreateSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less'),
  content: z.string().default(''),
  isPinned: z.boolean().or(z.string()).transform((val) => {
    if (typeof val === 'boolean') return val
    return val === 'true' || val === '1'
  }).default(false),
})

export const noteUpdateSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less').optional(),
  content: z.string().optional(),
  isPinned: z.boolean().optional(),
})

export type NoteCreateInput = z.infer<typeof noteCreateSchema>
export type NoteUpdateInput = z.infer<typeof noteUpdateSchema>
