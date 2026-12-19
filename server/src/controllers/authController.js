/**
 * Controllers for user registration, login, logout, and session inspection.
 */

import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import {
  AUTH_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  getAuthCookieOptions,
  getClearCookieOptions,
  getCsrfCookieOptions,
  getJwtExpiresIn,
  getJwtSecret,
} from '../config/auth.js';
import { User, normalizeEmail, serializeUser } from '../models/User.js';
import { ensureCsrfCookie } from '../middleware/auth.js';

const BCRYPT_ROUNDS = 12;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function issueSessionCookies(res, user) {
  const token = jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    getJwtSecret(),
    {
      algorithm: 'HS256',
      expiresIn: getJwtExpiresIn(),
    }
  );
  const csrfToken = crypto.randomBytes(32).toString('hex');
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  res.cookie(CSRF_COOKIE_NAME, csrfToken, getCsrfCookieOptions());
}

export async function register(req, res) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(422).json({ detail: 'Request body must be a JSON object.' });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';
  const confirmPassword =
    body.confirmPassword !== undefined
      ? typeof body.confirmPassword === 'string'
        ? body.confirmPassword
        : ''
      : undefined;

  const errors = [];
  if (name.length < 2 || name.length > 100) {
    errors.push('Full name must be between 2 and 100 characters.');
  }
  if (!email || !EMAIL_RE.test(email) || email.length > 254) {
    errors.push('Please enter a valid email address.');
  }
  if (password.length < 8 || password.length > 128) {
    errors.push('Password must be between 8 and 128 characters.');
  }
  if (confirmPassword !== undefined && confirmPassword !== password) {
    errors.push('Passwords do not match.');
  }

  if (errors.length > 0) {
    return res.status(422).json({ detail: errors.join(' '), errors });
  }

  try {
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return res.status(409).json({
        detail: 'An account with this email address already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    // Public registration MUST always assign role='user' and status='active'
    // regardless of any role/status fields sent in the request payload.
    const created = await User.create({
      name,
      email,
      passwordHash,
      role: 'user',
      status: 'active',
    });

    const user = serializeUser(created);
    issueSessionCookies(res, user);

    return res.status(201).json({ user });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        detail: 'An account with this email address already exists.',
      });
    }
    return res.status(500).json({
      detail: 'Registration failed due to a server error.',
    });
  }
}

export async function login(req, res) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(422).json({ detail: 'Request body must be a JSON object.' });
  }

  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !EMAIL_RE.test(email) || !password) {
    return res.status(422).json({
      detail: 'Valid email and password are required.',
    });
  }

  try {
    const userDoc = await User.findOne({ email }).select('+passwordHash');
    if (!userDoc) {
      return res.status(401).json({
        detail: 'Invalid email or password.',
      });
    }

    const passwordMatches = await bcrypt.compare(password, userDoc.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        detail: 'Invalid email or password.',
      });
    }

    if (userDoc.status !== 'active') {
      return res.status(403).json({
        detail: 'Your account has been deactivated. Please contact an administrator.',
      });
    }

    const user = serializeUser(userDoc);
    issueSessionCookies(res, user);

    return res.status(200).json({ user });
  } catch {
    return res.status(500).json({
      detail: 'Login failed due to a server error.',
    });
  }
}

export function logout(req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions(true));
  res.clearCookie(CSRF_COOKIE_NAME, getClearCookieOptions(false));
  return res.status(200).json({ loggedOut: true });
}

export function getMe(req, res) {
  ensureCsrfCookie(req, res);
  return res.status(200).json({ user: req.user });
}
