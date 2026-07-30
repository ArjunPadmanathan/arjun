import { Router } from 'express';
import * as controller from './worker.controller';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import { Role } from '@prisma/client';
import {
  createWorkerProfileSchema,
  updateWorkerProfileSchema,
  setAvailabilitySchema,
  searchWorkersSchema,
} from './worker.schema';

const router = Router();

// Public: customers browsing/searching don't need to be logged in.
router.get('/search', validate(searchWorkersSchema, 'query'), controller.search);
router.get('/:id', controller.getById);

// Worker-only: profile management.
router.post(
  '/me/profile',
  requireAuth,
  requireRole(Role.WORKER),
  validate(createWorkerProfileSchema),
  controller.createProfile,
);
router.patch(
  '/me/profile',
  requireAuth,
  requireRole(Role.WORKER),
  validate(updateWorkerProfileSchema),
  controller.updateProfile,
);
router.patch(
  '/me/availability',
  requireAuth,
  requireRole(Role.WORKER),
  validate(setAvailabilitySchema),
  controller.setAvailability,
);

export default router;
