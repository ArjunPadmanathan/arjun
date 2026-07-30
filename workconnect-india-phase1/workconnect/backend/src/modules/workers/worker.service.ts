import { Prisma, Role, VerificationStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { ApiError } from '../../utils/apiError';
import { boundingBox, haversineDistanceKm } from '../../utils/geo';
import { CreateWorkerProfileInput, SearchWorkersInput, UpdateWorkerProfileInput } from './worker.schema';

export async function createProfile(userId: string, input: CreateWorkerProfileInput) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw ApiError.notFound('User not found');
  if (user.role !== Role.WORKER) {
    throw ApiError.forbidden('Only accounts with the WORKER role can create a worker profile');
  }

  const existing = await prisma.workerProfile.findUnique({ where: { userId } });
  if (existing) throw ApiError.conflict('Worker profile already exists for this account');

  return prisma.workerProfile.create({
    data: { userId, ...input },
    include: { category: true },
  });
}

export async function getById(id: string) {
  const profile = await prisma.workerProfile.findUnique({
    where: { id },
    include: {
      category: true,
      user: { select: { id: true, fullName: true, avatarUrl: true, phone: true } },
    },
  });
  if (!profile) throw ApiError.notFound('Worker profile not found');
  return profile;
}

export async function updateProfile(userId: string, input: UpdateWorkerProfileInput) {
  const profile = await prisma.workerProfile.findUnique({ where: { userId } });
  if (!profile) throw ApiError.notFound('Worker profile not found');
  return prisma.workerProfile.update({ where: { userId }, data: input });
}

export async function setAvailability(userId: string, isAvailable: boolean) {
  const profile = await prisma.workerProfile.findUnique({ where: { userId } });
  if (!profile) throw ApiError.notFound('Worker profile not found');
  if (profile.verificationStatus !== VerificationStatus.VERIFIED) {
    throw ApiError.forbidden('Only verified workers can go live. Complete document verification first.');
  }
  return prisma.workerProfile.update({ where: { userId }, data: { isAvailable } });
}

interface SearchResultItem {
  id: string;
  bio: string | null;
  skills: string[];
  yearsExperience: number;
  hourlyRate: Prisma.Decimal | null;
  calloutFee: Prisma.Decimal | null;
  ratingAvg: number;
  ratingCount: number;
  completedJobs: number;
  isAvailable: boolean;
  verificationStatus: VerificationStatus;
  distanceKm: number;
  category: { id: string; name: string; slug: string };
  user: { id: string; fullName: string; avatarUrl: string | null };
}

/**
 * Two-stage search: a SQL bounding-box pre-filter (cheap, indexed) narrows
 * the candidate set, then exact haversine distance is computed in app code
 * and used for the final radius filter + optional distance sort.
 *
 * This keeps things correct and fast without requiring PostGIS — worth
 * migrating to PostGIS `ST_DWithin`/`ST_Distance` once search volume
 * justifies it (see README roadmap), but this scales comfortably to
 * city-level worker density.
 */
export async function search(input: SearchWorkersInput) {
  const { lat, lng, radiusKm, categoryId, minRating, availableNow, verifiedOnly } = input;
  const box = boundingBox(lat, lng, radiusKm);

  const where: Prisma.WorkerProfileWhereInput = {
    baseLatitude: { gte: box.minLat, lte: box.maxLat },
    baseLongitude: { gte: box.minLon, lte: box.maxLon },
    ...(categoryId ? { categoryId } : {}),
    ...(minRating !== undefined ? { ratingAvg: { gte: minRating } } : {}),
    ...(availableNow ? { isAvailable: true } : {}),
    ...(verifiedOnly ? { verificationStatus: VerificationStatus.VERIFIED } : {}),
  };

  const candidates = await prisma.workerProfile.findMany({
    where,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      user: { select: { id: true, fullName: true, avatarUrl: true } },
    },
    take: 500, // hard ceiling on the pre-filter set; fine for city-density search
  });

  const withDistance: SearchResultItem[] = candidates
    .map((w) => ({
      id: w.id,
      bio: w.bio,
      skills: w.skills,
      yearsExperience: w.yearsExperience,
      hourlyRate: w.hourlyRate,
      calloutFee: w.calloutFee,
      ratingAvg: w.ratingAvg,
      ratingCount: w.ratingCount,
      completedJobs: w.completedJobs,
      isAvailable: w.isAvailable,
      verificationStatus: w.verificationStatus,
      distanceKm: haversineDistanceKm(lat, lng, w.baseLatitude, w.baseLongitude),
      category: w.category,
      user: w.user,
    }))
    .filter((w) => w.distanceKm <= radiusKm);

  const sorters: Record<SearchWorkersInput['sortBy'], (a: SearchResultItem, b: SearchResultItem) => number> = {
    distance: (a, b) => a.distanceKm - b.distanceKm,
    rating: (a, b) => b.ratingAvg - a.ratingAvg,
    price: (a, b) => Number(a.hourlyRate ?? Infinity) - Number(b.hourlyRate ?? Infinity),
    experience: (a, b) => b.yearsExperience - a.yearsExperience,
  };
  withDistance.sort(sorters[input.sortBy]);

  const total = withDistance.length;
  const start = (input.page - 1) * input.pageSize;
  const items = withDistance.slice(start, start + input.pageSize);

  return {
    items,
    pagination: { page: input.page, pageSize: input.pageSize, total, totalPages: Math.ceil(total / input.pageSize) },
  };
}
