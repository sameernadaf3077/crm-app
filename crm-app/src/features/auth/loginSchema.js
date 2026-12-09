import { z } from 'zod'
import { CONTACT_STATUS } from '@/utils/constants'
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
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name is too long'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || /^[+()\d\s-]{7,20}$/.test(value), 'Enter a valid phone number'),
  company: z.string().trim().max(80, 'Company name is too long'),
  jobTitle: z.string().trim().max(80, 'Job title is too long'),
  status: z.enum(Object.values(CONTACT_STATUS)),
})
export const CONTACT_FORM_FIELDS = ['name', 'email', 'phone', 'company', 'jobTitle', 'status']

export const EMPTY_CONTACT = {
  name: '',
  email: '',
  phone: '',
  company: '',
  jobTitle: '',
  status: CONTACT_STATUS.LEAD,
}