import { z } from 'zod'
import { CONTACT_STATUS } from '@/utils/constants'

/**
 * Client-side rules for the contact form. The mock server re-validates (and also checks
 * email uniqueness, which only a server can know).
 * Optional fields use plain strings: an empty string is a valid "nothing entered".
 */
export const ContactSchema = z.object({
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