import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth } from '../../middleware/auth.middleware';
import { ApiError } from '../../utils/apiError';
import * as userService from './user.service';

const router = Router();
router.use(requireAuth);

router.get(
  '/me',
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw ApiError.unauthorized();
    res.json(await userService.getMe(req.auth.userId));
  }),
);

const updateMeSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  avatarUrl: z.string().url().optional(),
  email: z.string().email().optional(),
});

router.patch(
  '/me',
  validate(updateMeSchema),
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw ApiError.unauthorized();
    res.json(await userService.updateMe(req.auth.userId, req.body));
  }),
);

const addressSchema = z.object({
  label: z.string().trim().min(1).max(40),
  line1: z.string().trim().min(1).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(100),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  isDefault: z.boolean().optional(),
});

router.get(
  '/me/addresses',
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw ApiError.unauthorized();
    res.json(await userService.listAddresses(req.auth.userId));
  }),
);

router.post(
  '/me/addresses',
  validate(addressSchema),
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw ApiError.unauthorized();
    res.status(201).json(await userService.addAddress(req.auth.userId, req.body));
  }),
);

router.delete(
  '/me/addresses/:id',
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.auth) throw ApiError.unauthorized();
    await userService.deleteAddress(req.auth.userId, req.params.id);
    res.status(204).send();
  }),
);

export default router;
