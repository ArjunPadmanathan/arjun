import { z } from 'zod';

export const createWorkerProfileSchema = z.object({
  categoryId: z.string().uuid(),
  skills: z.array(z.string().trim().min(1)).default([]),
  bio: z.string().max(1000).optional(),
  yearsExperience: z.number().int().min(0).max(60).default(0),
  languages: z.array(z.string().trim().min(1)).default([]),
  hourlyRate: z.number().positive().optional(),
  calloutFee: z.number().min(0).optional(),
  serviceRadiusKm: z.number().positive().max(50).default(5),
  baseLatitude: z.number().min(-90).max(90),
  baseLongitude: z.number().min(-180).max(180),
});
export type CreateWorkerProfileInput = z.infer<typeof createWorkerProfileSchema>;

export const updateWorkerProfileSchema = createWorkerProfileSchema.partial();
export type UpdateWorkerProfileInput = z.infer<typeof updateWorkerProfileSchema>;

export const setAvailabilitySchema = z.object({
  isAvailable: z.boolean(),
});

export const searchWorkersSchema = z.object({
  categoryId: z.string().uuid().optional(),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().positive().max(50).default(10),
  minRating: z.coerce.number().min(0).max(5).optional(),
  availableNow: z.coerce.boolean().optional(),
  verifiedOnly: z.coerce.boolean().optional(),
  sortBy: z.enum(['distance', 'rating', 'price', 'experience']).default('distance'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});
export type SearchWorkersInput = z.infer<typeof searchWorkersSchema>;
