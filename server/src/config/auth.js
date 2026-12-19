/**
 * Authentication, JWT, and HTTP-only cookie configuration.
 */

import dotenv from 'dotenv';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '..', '..');
const PROJECT_ROOT = path.resolve(SERVER_ROOT, '..');

dotenv.config({ path: path.join(PROJECT_ROOT, '.env') });
dotenv.config({ path: path.join(SERVER_ROOT, '.env') });

export const AUTH_COOKIE_NAME = 'kubera_auth';
export const CSRF_COOKIE_NAME = 'kubera_csrf';
export const CSRF_HEADER_NAME = 'x-csrf-token';
export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const ephemeralDevSecret = crypto.randomBytes(32).toString('hex');

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret && secret.length >= 32) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET (at least 32 characters) must be configured in production.');
  }
  return ephemeralDevSecret;
}

export function getJwtExpiresIn() {
  return process.env.JWT_EXPIRES_IN?.trim() || '7d';
}

export function isProduction() {
  return process.env.NODE_ENV === 'production';
}

export function getAuthCookieOptions() {
  const prod = isProduction();
  return {
    httpOnly: true,
    secure: prod,
    sameSite: prod ? 'strict' : 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_MS,
  };
}

export function getCsrfCookieOptions() {
  const prod = isProduction();
  return {
    httpOnly: false, // Must be readable by client JS for double-submit CSRF header
    secure: prod,
    sameSite: prod ? 'strict' : 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_MS,
  };
}

export function getClearCookieOptions(httpOnly) {
  const prod = isProduction();
  return {
    httpOnly,
    secure: prod,
    sameSite: prod ? 'strict' : 'lax',
    path: '/',
  };
}

export function getAllowedOrigins() {
  const raw = process.env.CLIENT_ORIGIN?.trim();
  const base = raw
    ? raw
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean)
    : ['http://127.0.0.1:5173', 'http://localhost:5173'];

  const renderUrl = process.env.RENDER_EXTERNAL_URL?.trim();
  if (renderUrl && !base.includes(renderUrl)) {
    base.push(renderUrl);
  }
  return base;
}
