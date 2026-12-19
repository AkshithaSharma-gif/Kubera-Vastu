import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import app from '../../server/src/app.js';
import { connectDatabase, disconnectDatabase } from '../../server/src/config/db.js';
import { AUTH_COOKIE_NAME, CSRF_COOKIE_NAME } from '../../server/src/config/auth.js';
import { User } from '../../server/src/models/User.js';
import { SavedReport } from '../../server/src/models/SavedReport.js';
import { calculateKubera } from '../../server/src/calculations/kubera.js';
import { createAuthRouter } from '../../server/src/routes/authRoutes.js';
import { createLoginLimiter } from '../../server/src/middleware/rateLimit.js';
import {
  ensureAdminAccount,
  migrateLegacyReportsToAdmin,
} from '../../server/src/services/migrationService.js';

const require = createRequire(new URL('../../server/package.json', import.meta.url));
const request = require('supertest');
const express = require('express');
const cookieParser = require('cookie-parser');

function extractCookies(res) {
  const raw = res.headers['set-cookie'] || [];
  const map = {};
  for (const line of raw) {
    const [pair] = line.split(';');
    const eq = pair.indexOf('=');
    if (eq > 0) {
      map[pair.slice(0, eq).trim()] = pair.slice(eq + 1).trim();
    }
  }
  return map;
}

describe('Phase 2.1 Live Atlas Auth, Authorization, Isolation & Migration Tests', () => {
  const suffix = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
  const userAEmail = `usera_${suffix}@test-kubera.local`;
  const userBEmail = `userb_${suffix}@test-kubera.local`;
  const adminEmail = `admin_${suffix}@test-kubera.local`;
  const password = 'StrongPassword123!';

  let dbConnected = false;
  const createdUserIds = [];
  const createdReportIds = [];

  before(async () => {
    dbConnected = await connectDatabase();
  });

  after(async () => {
    if (dbConnected) {
      if (createdReportIds.length > 0) {
        await SavedReport.deleteMany({ _id: { $in: createdReportIds } });
      }
      if (createdUserIds.length > 0) {
        await SavedReport.deleteMany({ userId: { $in: createdUserIds } });
        await User.deleteMany({ _id: { $in: createdUserIds } });
      }
      await disconnectDatabase();
    }
  });

  it('registers regular users with bcrypt hash, rejects duplicates/invalid input, and ignores role escalation', async (t) => {
    if (!dbConnected) return t.skip('MongoDB Atlas not connected');

    // Invalid inputs
    const badEmail = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'not-an-email',
      password,
      confirmPassword: password,
    });
    assert.equal(badEmail.statusCode, 422);

    const mismatch = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: userAEmail,
      password,
      confirmPassword: 'DifferentPassword123!',
    });
    assert.equal(mismatch.statusCode, 422);

    // Valid registration — attempt to inject role: 'admin' must be ignored
    const regA = await request(app).post('/api/auth/register').send({
      name: 'User Alpha',
      email: `  ${userAEmail.toUpperCase()}  `,
      password,
      confirmPassword: password,
      role: 'admin',
      status: 'inactive',
    });
    assert.equal(regA.statusCode, 201);
    assert.equal(regA.body.user.email, userAEmail);
    assert.equal(regA.body.user.role, 'user');
    assert.equal(regA.body.user.status, 'active');
    assert.equal('passwordHash' in regA.body.user, false);
    createdUserIds.push(regA.body.user.id);

    // Verify password is stored hashed with bcrypt, never plaintext
    const dbUser = await User.findById(regA.body.user.id).select('+passwordHash').lean();
    assert.ok(dbUser.passwordHash.startsWith('$2'));
    assert.notEqual(dbUser.passwordHash, password);

    // Verify HTTP-only auth cookie is set
    const cookies = resCookies(regA);
    assert.ok(cookies.raw.some((c) => c.includes(`${AUTH_COOKIE_NAME}=`) && /HttpOnly/i.test(c)));
    assert.ok(cookies.map[CSRF_COOKIE_NAME]);

    // Duplicate email rejected
    const dup = await request(app).post('/api/auth/register').send({
      name: 'Duplicate Alpha',
      email: userAEmail,
      password,
      confirmPassword: password,
    });
    assert.equal(dup.statusCode, 409);

    // Register User B
    const regB = await request(app).post('/api/auth/register').send({
      name: 'User Beta',
      email: userBEmail,
      password,
      confirmPassword: password,
    });
    assert.equal(regB.statusCode, 201);
    createdUserIds.push(regB.body.user.id);
  });

  it('authenticates sessions, rejects bad credentials, supports logout, and blocks unauthenticated access', async (t) => {
    if (!dbConnected) return t.skip('MongoDB Atlas not connected');

    // Protected endpoints without cookie
    assert.equal((await request(app).get('/api/auth/me')).statusCode, 401);
    assert.equal((await request(app).get('/api/reports')).statusCode, 401);
    assert.equal((await request(app).get('/api/admin/users')).statusCode, 401);

    // Unknown account
    const unknown = await request(app).post('/api/auth/login').send({
      email: `unknown_${suffix}@example.com`,
      password,
    });
    assert.equal(unknown.statusCode, 401);

    // Incorrect password
    const wrongPass = await request(app).post('/api/auth/login').send({
      email: userAEmail,
      password: 'WrongPassword999!',
    });
    assert.equal(wrongPass.statusCode, 401);

    // Valid login with Agent
    const agent = request.agent(app);
    const loginRes = await agent.post('/api/auth/login').send({
      email: userAEmail,
      password,
    });
    assert.equal(loginRes.statusCode, 200);
    assert.equal(loginRes.body.user.email, userAEmail);
    const cookies = extractCookies(loginRes);

    // Session persistence via /api/auth/me
    const meRes = await agent.get('/api/auth/me');
    assert.equal(meRes.statusCode, 200);
    assert.equal(meRes.body.user.email, userAEmail);

    // Logout requires CSRF and clears session
    const logoutNoCsrf = await agent.post('/api/auth/logout');
    assert.equal(logoutNoCsrf.statusCode, 403);

    const logoutOk = await agent
      .post('/api/auth/logout')
      .set('X-CSRF-Token', cookies[CSRF_COOKIE_NAME]);
    assert.equal(logoutOk.statusCode, 200);
    assert.equal(logoutOk.body.loggedOut, true);

    const meAfterLogout = await agent.get('/api/auth/me');
    assert.equal(meAfterLogout.statusCode, 401);
  });

  it('enforces strict report isolation between User A and User B on live MongoDB Atlas', async (t) => {
    if (!dbConnected) return t.skip('MongoDB Atlas not connected');

    const agentA = request.agent(app);
    const loginA = await agentA.post('/api/auth/login').send({ email: userAEmail, password });
    const csrfA = extractCookies(loginA)[CSRF_COOKIE_NAME];

    const agentB = request.agent(app);
    const loginB = await agentB.post('/api/auth/login').send({ email: userBEmail, password });
    const csrfB = extractCookies(loginB)[CSRF_COOKIE_NAME];

    const snapA = calculateKubera(22, 68, 36, 1);
    const snapB = calculateKubera(22, 60, 36, 2);

    const repA = await agentA
      .post('/api/reports')
      .set('X-CSRF-Token', csrfA)
      .send({ reportName: `Alpha Plot ${suffix}`, snapshot: snapA });
    assert.equal(repA.statusCode, 201);
    const repAId = repA.body.report.id;
    createdReportIds.push(repAId);

    const repB = await agentB
      .post('/api/reports')
      .set('X-CSRF-Token', csrfB)
      .send({ reportName: `Beta Plot ${suffix}`, snapshot: snapB });
    assert.equal(repB.statusCode, 201);
    const repBId = repB.body.report.id;
    createdReportIds.push(repBId);

    // User A lists & searches only their own reports
    const listA = await agentA.get('/api/reports');
    assert.equal(listA.statusCode, 200);
    assert.equal(listA.body.reports.some((r) => r.id === repAId), true);
    assert.equal(listA.body.reports.some((r) => r.id === repBId), false);

    const searchBFromA = await agentA.get(`/api/reports?q=${encodeURIComponent('Beta Plot')}`);
    assert.equal(searchBFromA.statusCode, 200);
    assert.equal(searchBFromA.body.total, 0);

    // User A cannot view, rename, or delete User B's report
    assert.equal((await agentA.get(`/api/reports/${repBId}`)).statusCode, 404);
    assert.equal(
      (
        await agentA
          .patch(`/api/reports/${repBId}`)
          .set('X-CSRF-Token', csrfA)
          .send({ reportName: 'Tampered' })
      ).statusCode,
      404
    );
    assert.equal(
      (
        await agentA
          .delete(`/api/reports/${repBId}`)
          .set('X-CSRF-Token', csrfA)
      ).statusCode,
      404
    );
  });

  it('enforces admin-only RBAC, account deactivation, and idempotent legacy report migration', async (t) => {
    if (!dbConnected) return t.skip('MongoDB Atlas not connected');

    const agentA = request.agent(app);
    const loginA = await agentA.post('/api/auth/login').send({ email: userAEmail, password });
    const csrfA = extractCookies(loginA)[CSRF_COOKIE_NAME];
    const userAId = loginA.body.user.id;

    // Regular user cannot access admin APIs
    assert.equal((await agentA.get('/api/admin/overview')).statusCode, 403);
    assert.equal((await agentA.get('/api/admin/users')).statusCode, 403);
    assert.equal(
      (
        await agentA
          .patch(`/api/admin/users/${userAId}/status`)
          .set('X-CSRF-Token', csrfA)
          .send({ status: 'inactive' })
      ).statusCode,
      403
    );

    // Bootstrap test admin account & test idempotent legacy migration
    const adminSetup = await ensureAdminAccount({
      name: 'Test Admin',
      email: adminEmail,
      password,
    });
    assert.equal(adminSetup.user.role, 'admin');
    createdUserIds.push(adminSetup.user.id);

    // Insert a simulated legacy report without userId using raw collection driver
    const rawInsert = await SavedReport.collection.insertOne({
      reportName: `Legacy Report ${suffix}`,
      ...calculateKubera(22, 68, 36, 1),
      createdAt: new Date('2026-12-01T10:00:00Z'),
      updatedAt: new Date('2026-12-01T10:00:00Z'),
    });
    createdReportIds.push(rawInsert.insertedId);

    const mig1 = await migrateLegacyReportsToAdmin(adminSetup.user.id);
    assert.ok(mig1.modifiedCount >= 1);
    assert.equal(mig1.remainingUnassigned, 0);

    // Second run is strictly idempotent
    const mig2 = await migrateLegacyReportsToAdmin(adminSetup.user.id);
    assert.equal(mig2.legacyFound, 0);
    assert.equal(mig2.modifiedCount, 0);

    // Verify legacy report preserved original timestamp and belongs to admin
    const migratedDoc = await SavedReport.findById(rawInsert.insertedId).lean();
    assert.equal(String(migratedDoc.userId), adminSetup.user.id);
    assert.equal(
      new Date(migratedDoc.createdAt).toISOString(),
      '2026-12-01T10:00:00.000Z'
    );

    // Login as admin and verify admin APIs & user deactivation
    const adminAgent = request.agent(app);
    const adminLogin = await adminAgent.post('/api/auth/login').send({
      email: adminEmail,
      password,
    });
    assert.equal(adminLogin.statusCode, 200);
    assert.equal(adminLogin.body.user.role, 'admin');
    const adminCsrf = extractCookies(adminLogin)[CSRF_COOKIE_NAME];

    // Admin sees migrated legacy report in their own Saved Reports
    const adminReports = await adminAgent.get(`/api/reports?q=${encodeURIComponent(`Legacy Report ${suffix}`)}`);
    assert.equal(adminReports.statusCode, 200);
    assert.equal(adminReports.body.total, 1);

    // Admin lists users (never exposing passwordHash) & inspects report counts
    const usersRes = await adminAgent.get('/api/admin/users');
    assert.equal(usersRes.statusCode, 200);
    const listedUserA = usersRes.body.users.find((u) => u.id === userAId);
    assert.ok(listedUserA);
    assert.equal(listedUserA.reportCount, 1);
    assert.equal('passwordHash' in listedUserA, false);

    // Admin cannot deactivate self
    const selfDeactivate = await adminAgent
      .patch(`/api/admin/users/${adminSetup.user.id}/status`)
      .set('X-CSRF-Token', adminCsrf)
      .send({ status: 'inactive' });
    assert.equal(selfDeactivate.statusCode, 400);

    // Admin deactivates User A -> User A's existing cookie session and new login are both rejected
    const deactivateA = await adminAgent
      .patch(`/api/admin/users/${userAId}/status`)
      .set('X-CSRF-Token', adminCsrf)
      .send({ status: 'inactive' });
    assert.equal(deactivateA.statusCode, 200);
    assert.equal(deactivateA.body.user.status, 'inactive');

    assert.equal((await agentA.get('/api/auth/me')).statusCode, 403);
    assert.equal((await agentA.get('/api/reports')).statusCode, 403);
    assert.equal(
      (await request(app).post('/api/auth/login').send({ email: userAEmail, password })).statusCode,
      403
    );

    // Reactivate User A
    const reactivateA = await adminAgent
      .patch(`/api/admin/users/${userAId}/status`)
      .set('X-CSRF-Token', adminCsrf)
      .send({ status: 'active' });
    assert.equal(reactivateA.statusCode, 200);
    assert.equal(reactivateA.body.user.status, 'active');
  });

  it('enforces rate limiting on repeated failed authentication attempts', async () => {
    const miniApp = express();
    miniApp.use(cookieParser());
    miniApp.use(express.json());
    miniApp.use(
      '/api/auth',
      createAuthRouter({
        loginLimiter: createLoginLimiter({ max: 2, windowMs: 60_000 }),
      })
    );

    // 2 invalid-payload requests pass rate limiter and hit validation (422), 3rd hits 429
    const r1 = await request(miniApp).post('/api/auth/login').send({ email: 'bad', password: '' });
    const r2 = await request(miniApp).post('/api/auth/login').send({ email: 'bad', password: '' });
    const r3 = await request(miniApp).post('/api/auth/login').send({ email: 'bad', password: '' });

    if (dbConnected) {
      assert.equal(r1.statusCode, 422);
      assert.equal(r2.statusCode, 422);
      assert.equal(r3.statusCode, 429);
    }
  });
});

function resCookies(res) {
  const raw = res.headers['set-cookie'] || [];
  return { raw, map: extractCookies(res) };
}
