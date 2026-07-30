import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import * as authService from './auth.service';
import * as otpService from './otp.service';
import { ApiError } from '../../utils/apiError';
import { prisma } from '../../config/database';

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.signup(req.body);
  res.status(201).json(result);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.login(req.body);
  res.status(200).json(result);
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.refresh(req.body.refreshToken);
  res.status(200).json(result);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await authService.logout(req.body.refreshToken);
  res.status(204).send();
});

export const requestOtp = asyncHandler(async (req: Request, res: Response) => {
  const { phone } = req.body as { phone: string };
  if (!phone) throw ApiError.badRequest('phone is required');
  await otpService.requestOtp(phone);
  res.status(200).json({ message: 'OTP sent' });
});

export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  const { phone, code } = req.body as { phone: string; code: string };
  if (!phone || !code) throw ApiError.badRequest('phone and code are required');

  const valid = await otpService.verifyOtp(phone, code);
  if (!valid) throw ApiError.badRequest('Incorrect or expired OTP');

  await prisma.user.updateMany({ where: { phone }, data: { isPhoneVerified: true } });
  res.status(200).json({ verified: true });
});
