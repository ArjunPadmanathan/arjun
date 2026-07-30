import { redis } from '../../config/redis';
import { env } from '../../config/env';
import { ApiError } from '../../utils/apiError';

const OTP_TTL_SECONDS = 5 * 60;
const OTP_LENGTH = 6;

interface OtpProvider {
  send(phone: string, code: string): Promise<void>;
}

/**
 * Dev-mode provider: logs the code instead of sending an SMS, so the full
 * signup/login flow is testable end-to-end with zero external accounts.
 * Swap this for a TwilioOtpProvider (using env.TWILIO_ACCOUNT_SID /
 * TWILIO_AUTH_TOKEN, already defined in config/env.ts) before going live —
 * nothing else in the auth flow needs to change, since callers only ever
 * see the OtpProvider interface.
 */
class ConsoleOtpProvider implements OtpProvider {
  async send(phone: string, code: string): Promise<void> {
    console.log(`[OTP][DEV MODE] Code for ${phone}: ${code} (would be sent via SMS in production)`);
  }
}

const provider: OtpProvider = new ConsoleOtpProvider();

function generateCode(): string {
  const min = 10 ** (OTP_LENGTH - 1);
  const max = 10 ** OTP_LENGTH - 1;
  return String(Math.floor(min + Math.random() * (max - min))).padStart(OTP_LENGTH, '0');
}

function otpKey(phone: string) {
  return `otp:${phone}`;
}
function attemptsKey(phone: string) {
  return `otp:attempts:${phone}`;
}

export async function requestOtp(phone: string): Promise<void> {
  const code = generateCode();
  await redis.set(otpKey(phone), code, 'EX', OTP_TTL_SECONDS);
  await redis.del(attemptsKey(phone));
  await provider.send(phone, code);

  if (env.NODE_ENV !== 'production') {
    // Never log real OTPs in production logs — dev-only convenience.
    console.log(`[OTP][DEV MODE] Issued OTP ${code} for ${phone}, expires in ${OTP_TTL_SECONDS}s`);
  }
}

export async function verifyOtp(phone: string, code: string): Promise<boolean> {
  const attempts = await redis.incr(attemptsKey(phone));
  await redis.expire(attemptsKey(phone), OTP_TTL_SECONDS);
  if (attempts > 5) {
    throw ApiError.forbidden('Too many incorrect attempts. Request a new OTP.');
  }

  const stored = await redis.get(otpKey(phone));
  if (!stored || stored !== code) {
    return false;
  }

  await redis.del(otpKey(phone));
  await redis.del(attemptsKey(phone));
  return true;
}
