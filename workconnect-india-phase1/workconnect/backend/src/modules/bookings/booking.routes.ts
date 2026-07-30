import { Router } from 'express';
import * as controller from './booking.controller';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import { Role } from '@prisma/client';
import { createBookingSchema, quoteSchema, cancelSchema, verifyOtpSchema } from './booking.schema';
import { z } from 'zod';

const router = Router();

router.use(requireAuth); // every booking route requires a logged-in user

router.post('/', requireRole(Role.CUSTOMER), validate(createBookingSchema), controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);

router.post('/:id/quote', requireRole(Role.WORKER), validate(quoteSchema), controller.quote);
router.post('/:id/accept', requireRole(Role.CUSTOMER), controller.accept);
router.post('/:id/en-route', requireRole(Role.WORKER), controller.markEnRoute);
router.post('/:id/arrived', requireRole(Role.WORKER), controller.markArrived);
router.post('/:id/verify-otp', requireRole(Role.WORKER), validate(verifyOtpSchema), controller.verifyOtp);
router.post(
  '/:id/complete',
  requireRole(Role.WORKER),
  validate(z.object({ finalPrice: z.number().positive().optional() })),
  controller.complete,
);
router.post('/:id/confirm', requireRole(Role.CUSTOMER), controller.confirm);
router.post('/:id/cancel', validate(cancelSchema), controller.cancel);

export default router;
