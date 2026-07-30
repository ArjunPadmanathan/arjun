import { Router } from 'express';
import * as controller from './auth.controller';
import { validate } from '../../middleware/validate.middleware';
import { authLimiter } from '../../middleware/rateLimit.middleware';
import { signupSchema, loginSchema, refreshSchema } from './auth.schema';

const router = Router();

router.post('/signup', authLimiter, validate(signupSchema), controller.signup);
router.post('/login', authLimiter, validate(loginSchema), controller.login);
router.post('/refresh', authLimiter, validate(refreshSchema), controller.refresh);
router.post('/logout', controller.logout);

router.post('/otp/request', authLimiter, controller.requestOtp);
router.post('/otp/verify', authLimiter, controller.verifyOtp);

export default router;
