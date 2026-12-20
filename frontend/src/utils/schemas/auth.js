import { z } from 'zod'

const usernameSchema = z
  .string()
  .trim()
  .min(3, 'Username must be at least 3 characters')
  .max(10, 'Username must be at most 10 characters')
  .regex(/^[a-zA-Z0-9_]+$/, 'Username can use only letters, numbers, and underscores')
  .transform((value) => value.toLowerCase())

const emailSchema = z
  .string()
  .trim()
  .max(254, 'Email must be at most 254 characters')
  .email('Enter a valid email address')
  .transform((value) => value.toLowerCase())

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .refine((value) => new TextEncoder().encode(value).length <= 72, 'Password must be at most 72 bytes')

const firstNameSchema = z.string().trim().min(1, 'First name is required').max(100, 'First name must be at most 100 characters')
const lastNameSchema = z.string().trim().min(1, 'Last name is required').max(100, 'Last name must be at most 100 characters')
const bioSchema = z.string().trim().max(2000, 'Bio must be at most 2000 characters').optional().or(z.literal(''))

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, 'Email or username is required')
    .max(254, 'Email or username is too long')
    .transform((value) => value.toLowerCase()),
  password: z
    .string()
    .min(1, 'Password is required')
    .refine((value) => new TextEncoder().encode(value).length <= 72, 'Password must be at most 72 bytes'),
})

export const registerSchema = z.object({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
  type: z.enum(['STUDENT', 'TEACHER']),
  bio: bioSchema,
})

export function firstSchemaError(error) {
  return error.issues[0]?.message || 'Please check the information you entered.'
}

export const profileSchema = z.object({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  username: usernameSchema,
  bio: bioSchema,
})

export const editUserSchema = registerSchema.omit({ password: true, email: true }).partial()
