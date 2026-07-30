import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { ApiError } from '../../utils/apiError';
import * as bookingService from './booking.service';

function ctx(req: Request) {
  if (!req.auth) throw ApiError.unauthorized();
  return req.auth;
}

export const create = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = ctx(req);
  const booking = await bookingService.create(userId, req.body);
  res.status(201).json(booking);
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const { userId, role } = ctx(req);
  res.json(await bookingService.listForUser(userId, role));
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const { userId, role } = ctx(req);
  res.json(await bookingService.getById(req.params.id, userId, role));
});

export const quote = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = ctx(req);
  res.json(await bookingService.quote(req.params.id, userId, req.body.quotedPrice));
});

export const accept = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = ctx(req);
  res.json(await bookingService.accept(req.params.id, userId));
});

export const markEnRoute = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = ctx(req);
  res.json(await bookingService.markEnRoute(req.params.id, userId));
});

export const markArrived = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = ctx(req);
  res.json(await bookingService.markArrived(req.params.id, userId));
});

export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = ctx(req);
  res.json(await bookingService.verifyOtpAndStart(req.params.id, userId, req.body.otpCode));
});

export const complete = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = ctx(req);
  res.json(await bookingService.complete(req.params.id, userId, req.body.finalPrice));
});

export const confirm = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = ctx(req);
  res.json(await bookingService.confirm(req.params.id, userId));
});

export const cancel = asyncHandler(async (req: Request, res: Response) => {
  const { userId, role } = ctx(req);
  res.json(await bookingService.cancel(req.params.id, userId, role, req.body.reason));
});
