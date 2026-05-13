// src/Modules/Auth/AuthDTO.ts
import { z } from "zod"

export const createUserSchema = {
  body: z.object({
    email: z.string().email("Invalid email address"),
    firstName: z.string().min(2, "First name is too short"),
    lastName: z.string().min(2, "Last name is too short"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    interests: z.array(z.string()).optional(),
    // You can make optional fields available too based on your Mongoose schema
    username: z.string().optional(),
  }),
}

// Extract the inferred TypeScript type for the validated body
export type CreateUserDTO = z.infer<typeof createUserSchema.body>

export const loginSchema = {
  body: z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
  }),
}

export type LoginDTO = z.infer<typeof loginSchema.body>
