import { z } from 'zod';

export const createBookingSchema = z.object({
  workerId: z.string().uuid(),
  categoryId: z.string().uuid(),
  addressId: z.string().uuid(),
  description: z.string().trim().min(10, 'Please describe the job in a bit more detail').max(1000),
  photoUrls: z.array(z.string().url()).max(6).default([]),
  scheduledFor: z.coerce.date().optional(),
});
export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const quoteSchema = z.object({
  quotedPrice: z.number().positive(),
});

export const cancelSchema = z.object({
  reason: z.string().trim().min(3).max(300),
});

export const verifyOtpSchema = z.object({
  otpCode: z.string().length(6),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
  photoUrls: z.array(z.string().url()).max(6).default([]),
});
