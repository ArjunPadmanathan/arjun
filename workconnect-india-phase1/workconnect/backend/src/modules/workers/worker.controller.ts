import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { ApiError } from '../../utils/apiError';
import * as workerService from './worker.service';

export const createProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.auth) throw ApiError.unauthorized();
  const profile = await workerService.createProfile(req.auth.userId, req.body);
  res.status(201).json(profile);
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const profile = await workerService.getById(req.params.id);
  res.status(200).json(profile);
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.auth) throw ApiError.unauthorized();
  const profile = await workerService.updateProfile(req.auth.userId, req.body);
  res.status(200).json(profile);
});

export const setAvailability = asyncHandler(async (req: Request, res: Response) => {
  if (!req.auth) throw ApiError.unauthorized();
  const profile = await workerService.setAvailability(req.auth.userId, req.body.isAvailable);
  res.status(200).json(profile);
});

export const search = asyncHandler(async (req: Request, res: Response) => {
  const results = await workerService.search(req.query as never);
  res.status(200).json(results);
});
