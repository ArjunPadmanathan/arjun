import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth } from '../../middleware/auth.middleware';
import * as categoryService from './category.service';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req: Request, res: Response) => {
    res.json(await categoryService.list());
  }),
);

const submitCustomSchema = z.object({ name: z.string().trim().min(2).max(60) });

router.post(
  '/custom',
  requireAuth,
  validate(submitCustomSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const category = await categoryService.submitCustom(req.body.name);
    res.status(201).json({ ...category, note: 'Submitted for admin review before it appears in search.' });
  }),
);

export default router;
