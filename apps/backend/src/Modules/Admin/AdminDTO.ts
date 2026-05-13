import { z } from "zod"
import { UserRole } from "@/models/User"

export const createUserSchema = {
  body: z.object({
    email: z.string().email("Invalid email"),
    firstName: z.string().min(1, "First name required"),
    lastName: z.string().min(1, "Last name required"),
    password: z.string().min(8, "Password must be at least 8 chars"),
    role: z.enum(["user", "admin"]).optional().default("user"),
    interests: z.array(z.string()).optional(),
  }),
}

export const updateUserSchema = {
  body: z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    role: z.enum(["user", "admin"]).optional(),
    interests: z.array(z.string()).optional(),
  }),
  params: z.object({ id: z.string().min(1) }),
}

export const userIdParams = {
  params: z.object({ id: z.string().min(1) }),
}

export type CreateUserDTO = z.infer<typeof createUserSchema.body>
export type UpdateUserDTO = z.infer<typeof updateUserSchema.body>
