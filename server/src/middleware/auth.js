/**
 * Authentication, role authorization, and CSRF protection middleware.
 */

import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import {
  AUTH_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  CSRF_HEADER_NAME,
  getJwtSecret,
  getCsrfCookieOptions,
} from '../config/auth.js';
import { getDatabaseStatus } from '../config/db.js';
import { User, serializeUser } from '../models/User.js';

export function ensureCsrfCookie(req, res) {
  const existing = req.cookies?.[CSRF_COOKIE_NAME];
  if (typeof existing === 'string' && existing.length >= 32) {
    return existing;
  }
  const token = crypto.randomBytes(32).toString('hex');
  res.cookie(CSRF_COOKIE_NAME, token, getCsrfCookieOptions());
  return token;
}

export async function authenticate(req, res, next) {
  const dbStatus = getDatabaseStatus();
  if (!dbStatus.connected) {
    return res.status(503).json({
      detail: 'Authentication service is unavailable because the database is disconnected.',
      database: dbStatus,
    });
  }

  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token || typeof token !== 'string') {
    return res.status(401).json({
      detail: 'Authentication required. Please log in.',
    });
  }

  let payload;
  try {
    payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({
      detail: 'Session expired or invalid. Please log in again.',
    });
  }

  if (!payload?.sub) {
    return res.status(401).json({
      detail: 'Invalid authentication session.',
    });
  }

  try {
    const userDoc = await User.findById(payload.sub).lean();
    if (!userDoc) {
      return res.status(401).json({
        detail: 'Account not found. Please log in again.',
      });
    }

    if (userDoc.status !== 'active') {
      return res.status(403).json({
        detail: 'Your account has been deactivated. Please contact an administrator.',
      });
    }

    req.user = serializeUser(userDoc);
    return next();
  } catch {
    return res.status(500).json({
      detail: 'Unable to verify authentication session.',
    });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ detail: 'Authentication required.' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      detail: 'Administrator access required.',
    });
  }
  return next();
}

export function verifyCsrf(req, res, next) {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get(CSRF_HEADER_NAME);

  if (
    typeof cookieToken !== 'string' ||
    typeof headerToken !== 'string' ||
    cookieToken.length < 32 ||
    headerToken.length !== cookieToken.length
  ) {
    return res.status(403).json({
      detail: 'CSRF token missing or invalid.',
    });
  }

  const a = Buffer.from(cookieToken, 'utf8');
  const b = Buffer.from(headerToken, 'utf8');
  if (!crypto.timingSafeEqual(a, b)) {
    return res.status(403).json({
      detail: 'CSRF token mismatch.',
    });
  }

  return next();
}
