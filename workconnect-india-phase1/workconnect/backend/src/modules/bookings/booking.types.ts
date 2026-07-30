import { BookingStatus, Role } from '@prisma/client';

/**
 * Maps each status to the statuses it may legally move to, and which
 * role(s) are allowed to trigger that specific transition. Any transition
 * not listed here is rejected by booking.service.transition().
 *
 *   REQUESTED -> QUOTED -> ACCEPTED -> EN_ROUTE -> ARRIVED -> IN_PROGRESS
 *       -> COMPLETED -> CONFIRMED
 *
 * CANCELLED branches off anywhere before work has started (ARRIVED).
 * DISPUTED branches off COMPLETED if the customer doesn't confirm cleanly.
 */
export const TRANSITIONS: Record<BookingStatus, Partial<Record<BookingStatus, Role[]>>> = {
  REQUESTED: {
    QUOTED: [Role.WORKER],
    CANCELLED: [Role.CUSTOMER, Role.WORKER, Role.ADMIN],
  },
  QUOTED: {
    ACCEPTED: [Role.CUSTOMER],
    CANCELLED: [Role.CUSTOMER, Role.WORKER, Role.ADMIN],
  },
  ACCEPTED: {
    EN_ROUTE: [Role.WORKER],
    CANCELLED: [Role.CUSTOMER, Role.WORKER, Role.ADMIN],
  },
  EN_ROUTE: {
    ARRIVED: [Role.WORKER],
    CANCELLED: [Role.CUSTOMER, Role.WORKER, Role.ADMIN],
  },
  ARRIVED: {
    IN_PROGRESS: [Role.WORKER], // gated on OTP match in booking.service
    CANCELLED: [Role.CUSTOMER, Role.WORKER, Role.ADMIN],
  },
  IN_PROGRESS: {
    COMPLETED: [Role.WORKER],
    DISPUTED: [Role.CUSTOMER, Role.ADMIN],
  },
  COMPLETED: {
    CONFIRMED: [Role.CUSTOMER],
    DISPUTED: [Role.CUSTOMER, Role.ADMIN],
  },
  CONFIRMED: {},
  CANCELLED: {},
  DISPUTED: {
    CANCELLED: [Role.ADMIN],
    CONFIRMED: [Role.ADMIN],
  },
};

export function canTransition(from: BookingStatus, to: BookingStatus, role: Role): boolean {
  return TRANSITIONS[from]?.[to]?.includes(role) ?? false;
}
