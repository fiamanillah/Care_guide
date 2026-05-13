import { z } from "zod"

export const createNoteSchema = {
  body: z.object({
    title: z.string().min(1, "Title is required"),
    content: z.string().min(1, "Content is required"),
    tags: z.array(z.string()).optional(),
  }),
}

export const updateNoteSchema = {
  body: z.object({
    title: z.string().optional(),
    content: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
  params: z.object({ id: z.string().min(1) }),
}

export const noteIdParams = {
  params: z.object({ id: z.string().min(1) }),
}

export type CreateNoteDTO = z.infer<typeof createNoteSchema.body>
export type UpdateNoteDTO = z.infer<typeof updateNoteSchema.body>
