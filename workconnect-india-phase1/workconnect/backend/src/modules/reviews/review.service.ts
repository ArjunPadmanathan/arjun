import { BookingStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { ApiError } from '../../utils/apiError';

interface CreateReviewInput {
  rating: number;
  comment?: string;
  photoUrls: string[];
}

export async function create(bookingId: string, customerId: string, input: CreateReviewInput) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw ApiError.notFound('Booking not found');
  if (booking.customerId !== customerId) throw ApiError.forbidden('Not your booking');
  if (booking.status !== BookingStatus.CONFIRMED) {
    throw ApiError.badRequest('You can only review a booking after it is confirmed complete');
  }

  const existing = await prisma.review.findUnique({ where: { bookingId } });
  if (existing) throw ApiError.conflict('This booking has already been reviewed');

  const review = await prisma.review.create({
    data: {
      bookingId,
      authorId: customerId,
      workerId: booking.workerId,
      rating: input.rating,
      comment: input.comment,
      photoUrls: input.photoUrls,
    },
  });

  // Recompute the rolling average from the worker's own review set — a
  // small aggregate query, but exact rather than an incrementally-drifting
  // running average, and cheap since a single worker's review count stays
  // in the hundreds/low-thousands even at high volume.
  const agg = await prisma.review.aggregate({
    where: { workerId: booking.workerId },
    _avg: { rating: true },
    _count: true,
  });

  await prisma.workerProfile.update({
    where: { id: booking.workerId },
    data: {
      ratingAvg: agg._avg.rating ?? input.rating,
      ratingCount: agg._count,
    },
  });

  return review;
}

export async function listForWorker(workerId: string) {
  return prisma.review.findMany({
    where: { workerId },
    orderBy: { createdAt: 'desc' },
    include: { author: { select: { fullName: true, avatarUrl: true } } },
  });
}
