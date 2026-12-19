/**
 * Rate limiters for authentication endpoints.
 */

import { rateLimit } from 'express-rate-limit';

export function createLoginLimiter({ max = 25, windowMs = 15 * 60 * 1000 } = {}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
      detail: 'Too many failed login attempts. Please wait a few minutes and try again.',
    },
  });
}

export function createRegisterLimiter({ max = 20, windowMs = 15 * 60 * 1000 } = {}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      detail: 'Too many registration attempts from this IP. Please try again later.',
    },
  });
}
