/**
 * Authentication API routes.
 */

import { Router } from 'express';
import { requireDatabase } from '../middleware/validateReport.js';
import { authenticate, verifyCsrf } from '../middleware/auth.js';
import { createLoginLimiter, createRegisterLimiter } from '../middleware/rateLimit.js';
import { register, login, logout, getMe } from '../controllers/authController.js';

export function createAuthRouter({
  loginLimiter = createLoginLimiter(),
  registerLimiter = createRegisterLimiter(),
} = {}) {
  const router = Router();

  router.post('/register', requireDatabase, registerLimiter, register);
  router.post('/login', requireDatabase, loginLimiter, login);
  router.post('/logout', authenticate, verifyCsrf, logout);
  router.get('/me', requireDatabase, authenticate, getMe);

  return router;
}

export default createAuthRouter();
