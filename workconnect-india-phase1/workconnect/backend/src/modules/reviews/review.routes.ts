import { Router, Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import { Role } from '@prisma/client';
import { ApiError } from '../../utils/apiError';
import { reviewSchema } from '../bookings/booking.schema';
import * as reviewService from './review.service';

const router = Router();

router.post(
  '/bookings/:bookingId/review',
  requireAuth,
  requireRole(Role.CUSTOMER),
  validate(reviewSchema),
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw ApiError.unauthorized();
    const review = await reviewService.create(req.params.bookingId, req.auth.userId, req.body);
    res.status(201).json(review);
  }),
);

router.get(
  '/workers/:workerId/reviews',
  asyncHandler(async (req: Request, res: Response) => {
    res.json(await reviewService.listForWorker(req.params.workerId));
  }),
);

export default router;
