import { z } from 'zod'

/** Single source of truth for login form rules. The same schema pattern is reused for contacts on Day 6. */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
  remember: z.boolean(),
})