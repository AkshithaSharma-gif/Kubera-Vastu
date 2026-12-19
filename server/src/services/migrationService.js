/**
 * Idempotent bootstrap and legacy report migration service.
 */

import bcrypt from 'bcryptjs';
import { User, normalizeEmail, serializeUser } from '../models/User.js';
import { SavedReport } from '../models/SavedReport.js';

const BCRYPT_ROUNDS = 12;

/**
 * Ensure an initial administrator exists using supplied credentials (never hardcoded).
 * Idempotent: if an account with the normalized email already exists, ensures role='admin'
 * and status='active' without duplicating users.
 */
export async function ensureAdminAccount({ name, email, password }) {
  const normalizedEmail = normalizeEmail(email);
  const cleanName = typeof name === 'string' && name.trim() ? name.trim() : 'Kubera Administrator';

  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('A valid administrator email is required.');
  }

  let adminDoc = await User.findOne({ email: normalizedEmail });
  if (adminDoc) {
    let changed = false;
    if (adminDoc.role !== 'admin') {
      adminDoc.role = 'admin';
      changed = true;
    }
    if (adminDoc.status !== 'active') {
      adminDoc.status = 'active';
      changed = true;
    }
    if (changed) {
      await adminDoc.save();
    }
    return {
      user: serializeUser(adminDoc),
      created: false,
    };
  }

  if (typeof password !== 'string' || password.length < 8) {
    throw new Error('Administrator password must be at least 8 characters when creating a new admin.');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  adminDoc = await User.create({
    name: cleanName,
    email: normalizedEmail,
    passwordHash,
    role: 'admin',
    status: 'active',
  });

  return {
    user: serializeUser(adminDoc),
    created: true,
  };
}

/**
 * Idempotently assign any legacy SavedReport records lacking a userId
 * to the specified administrator account without altering snapshots or timestamps.
 */
export async function migrateLegacyReportsToAdmin(adminUserId) {
  if (!adminUserId) {
    throw new Error('adminUserId is required for legacy report migration.');
  }

  const legacyFilter = {
    $or: [{ userId: { $exists: false } }, { userId: null }],
  };

  const legacyBefore = await SavedReport.countDocuments(legacyFilter);
  const result = await SavedReport.updateMany(
    legacyFilter,
    { $set: { userId: adminUserId } },
    { timestamps: false }
  );
  const legacyAfter = await SavedReport.countDocuments(legacyFilter);

  return {
    legacyFound: legacyBefore,
    matchedCount: result.matchedCount ?? legacyBefore,
    modifiedCount: result.modifiedCount ?? 0,
    remainingUnassigned: legacyAfter,
  };
}
