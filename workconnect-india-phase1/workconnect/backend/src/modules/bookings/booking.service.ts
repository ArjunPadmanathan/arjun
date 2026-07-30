import { Booking, BookingStatus, Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { ApiError } from '../../utils/apiError';
import { CreateBookingInput } from './booking.schema';
import { canTransition } from './booking.types';

function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/** Loads a booking and confirms the actor is the customer, the assigned worker, or an admin. */
async function loadAuthorized(bookingId: string, userId: string, role: Role) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { worker: true },
  });
  if (!booking) throw ApiError.notFound('Booking not found');

  const isCustomer = booking.customerId === userId;
  const isAssignedWorker = booking.worker.userId === userId;
  if (role !== Role.ADMIN && !isCustomer && !isAssignedWorker) {
    throw ApiError.forbidden('You do not have access to this booking');
  }
  return booking;
}

async function applyTransition(
  booking: Booking,
  to: BookingStatus,
  role: Role,
  actorId: string,
  extra: Partial<Booking> = {},
) {
  if (!canTransition(booking.status, to, role)) {
    throw ApiError.badRequest(`Cannot move booking from ${booking.status} to ${to} as ${role}`);
  }

  const [updated] = await prisma.$transaction([
    prisma.booking.update({ where: { id: booking.id }, data: { status: to, ...extra } }),
    prisma.bookingStatusEvent.create({
      data: { bookingId: booking.id, fromStatus: booking.status, toStatus: to, changedBy: role },
    }),
  ]);

  void actorId; // reserved for future audit detail (e.g. admin override notes)
  return updated;
}

export async function create(customerId: string, input: CreateBookingInput) {
  const worker = await prisma.workerProfile.findUnique({ where: { id: input.workerId } });
  if (!worker) throw ApiError.notFound('Worker not found');
  if (!worker.isAvailable) throw ApiError.conflict('This worker is not currently available');

  const address = await prisma.address.findUnique({ where: { id: input.addressId } });
  if (!address || address.userId !== customerId) {
    throw ApiError.badRequest('Invalid address for this account');
  }

  const booking = await prisma.booking.create({
    data: {
      customerId,
      workerId: input.workerId,
      categoryId: input.categoryId,
      addressId: input.addressId,
      description: input.description,
      photoUrls: input.photoUrls,
      scheduledFor: input.scheduledFor,
    },
  });

  await prisma.bookingStatusEvent.create({
    data: { bookingId: booking.id, toStatus: BookingStatus.REQUESTED, changedBy: Role.CUSTOMER },
  });

  return booking;
}

export async function listForUser(userId: string, role: Role) {
  if (role === Role.WORKER) {
    const profile = await prisma.workerProfile.findUnique({ where: { userId } });
    if (!profile) return [];
    return prisma.booking.findMany({
      where: { workerId: profile.id },
      orderBy: { createdAt: 'desc' },
      include: { category: true, address: true },
    });
  }
  return prisma.booking.findMany({
    where: { customerId: userId },
    orderBy: { createdAt: 'desc' },
    include: { category: true, address: true, worker: { include: { user: true } } },
  });
}

export async function getById(bookingId: string, userId: string, role: Role) {
  return loadAuthorized(bookingId, userId, role);
}

export async function quote(bookingId: string, userId: string, quotedPrice: number) {
  const booking = await loadAuthorized(bookingId, userId, Role.WORKER);
  return applyTransition(booking, BookingStatus.QUOTED, Role.WORKER, userId, { quotedPrice });
}

export async function accept(bookingId: string, userId: string) {
  const booking = await loadAuthorized(bookingId, userId, Role.CUSTOMER);
  return applyTransition(booking, BookingStatus.ACCEPTED, Role.CUSTOMER, userId, {
    otpCode: generateOtp(),
  });
}

export async function markEnRoute(bookingId: string, userId: string) {
  const booking = await loadAuthorized(bookingId, userId, Role.WORKER);
  return applyTransition(booking, BookingStatus.EN_ROUTE, Role.WORKER, userId);
}

export async function markArrived(bookingId: string, userId: string) {
  const booking = await loadAuthorized(bookingId, userId, Role.WORKER);
  return applyTransition(booking, BookingStatus.ARRIVED, Role.WORKER, userId);
}

/** Worker enters the OTP the customer reads out in person, confirming they're on-site. */
export async function verifyOtpAndStart(bookingId: string, userId: string, otpCode: string) {
  const booking = await loadAuthorized(bookingId, userId, Role.WORKER);
  if (booking.otpCode !== otpCode) {
    throw ApiError.badRequest('Incorrect OTP');
  }
  return applyTransition(booking, BookingStatus.IN_PROGRESS, Role.WORKER, userId, {
    otpVerifiedAt: new Date(),
  });
}

export async function complete(bookingId: string, userId: string, finalPrice?: number) {
  const booking = await loadAuthorized(bookingId, userId, Role.WORKER);
  return applyTransition(booking, BookingStatus.COMPLETED, Role.WORKER, userId, {
    finalPrice: finalPrice ?? booking.quotedPrice,
  });
}

/**
 * Customer confirms satisfactory completion. This is also the hook point
 * for Phase 2 payment capture (Razorpay order settlement) — settle the
 * payment here before flipping to CONFIRMED, inside the same transaction
 * boundary as applyTransition, once the payment service exists.
 */
export async function confirm(bookingId: string, userId: string) {
  const booking = await loadAuthorized(bookingId, userId, Role.CUSTOMER);
  const updated = await applyTransition(booking, BookingStatus.CONFIRMED, Role.CUSTOMER, userId);

  await prisma.workerProfile.update({
    where: { id: booking.workerId },
    data: { completedJobs: { increment: 1 } },
  });

  return updated;
}

export async function cancel(bookingId: string, userId: string, role: Role, reason: string) {
  const booking = await loadAuthorized(bookingId, userId, role);
  return applyTransition(booking, BookingStatus.CANCELLED, role, userId, {
    cancelledBy: role,
    cancelReason: reason,
  });
}
