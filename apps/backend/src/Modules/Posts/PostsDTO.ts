import { z } from "zod"

export const createPostSchema = {
  body: z.object({
    title: z.string().min(1, "Title is required"),
    body: z.string().min(1, "Body is required"),
    tags: z.array(z.string()).optional(),
  }),
}

export const updatePostSchema = {
  body: z.object({
    title: z.string().optional(),
    body: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
  params: z.object({ id: z.string().min(1) }),
}

export const postIdParams = {
  params: z.object({ id: z.string().min(1) }),
}

export const userIdParams = {
  params: z.object({ userId: z.string().min(1) }),
}

export type CreatePostDTO = z.infer<typeof createPostSchema.body>
export type UpdatePostDTO = z.infer<typeof updatePostSchema.body>
