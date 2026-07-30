import { z } from 'zod';
import { Role } from '@prisma/client';

const phoneRegex = /^\+?[1-9]\d{9,14}$/; // permissive E.164-ish check for Indian + international numbers

export const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().regex(phoneRegex, 'Enter a valid phone number, e.g. +919876543210'),
  email: z.string().email().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.nativeEnum(Role).default(Role.CUSTOMER),
});
export type SignupInput = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  phone: z.string().regex(phoneRegex),
  password: z.string().min(1),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});
export type RefreshInput = z.infer<typeof refreshSchema>;
