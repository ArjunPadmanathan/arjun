import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { redis } from '../config/redis';

// Shared Redis store means the limit holds even when you scale the API
// to multiple instances behind a load balancer — an in-memory store would
// let each instance grant its own separate quota.
function redisStore(prefix: string) {
  return new RedisStore({
    sendCommand: (...args: string[]) => redis.call(...args) as Promise<any>,
    prefix,
  });
}

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  store: redisStore('rl:general:'),
  message: { error: 'Too many requests, please slow down.' },
});

// Auth endpoints get a much tighter limit — these are the highest-value
// target for credential stuffing / OTP brute force.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  store: redisStore('rl:auth:'),
  message: { error: 'Too many auth attempts, please try again later.' },
});
