import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import app from '../../server/src/app.js';
import { AUTH_COOKIE_NAME, CSRF_COOKIE_NAME, getJwtSecret } from '../../server/src/config/auth.js';
import { calculateKubera } from '../../server/src/calculations/kubera.js';
import { SavedReport } from '../../server/src/models/SavedReport.js';
import { User } from '../../server/src/models/User.js';

const require = createRequire(new URL('../../server/package.json', import.meta.url));
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

describe('Saved Reports API — Unauthenticated & Disconnected Handling', () => {
  it('GET /api/health reports database status without exposing URI', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.status, 'ok');
    assert.ok(res.body.database);
    assert.equal(typeof res.body.database.configured, 'boolean');
    assert.equal(typeof res.body.database.connected, 'boolean');
    assert.equal(JSON.stringify(res.body).includes('mongodb+srv://'), false);
  });

  it('rejects unauthenticated requests to /api/reports with 401 (or 503 when DB disconnected)', async () => {
    const rList = await request(app).get('/api/reports');
    assert.ok([401, 503].includes(rList.statusCode));

    const rPost = await request(app).post('/api/reports').send({ reportName: 'Test' });
    assert.ok([401, 503].includes(rPost.statusCode));
  });

  it('calculation endpoint /api/calculate remains functional regardless of DB state', async () => {
    const res = await request(app).post('/api/calculate').send({
      length: 22,
      breadth: 68,
      height: 36,
      nakshatra: 1,
    });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.calculations.area, 66);
    assert.equal(res.body.calculations.runam, 4);
    assert.equal(res.body.calculations.yoni, 6);
    assert.equal(res.body.calculations.amsam, 3);
    assert.equal(res.body.calculations.age, 114);
  });
});

describe('Saved Reports API — Authenticated Ownership & CRUD (Mocked Mongoose)', () => {
  let origReadyStateDesc;
  let origUserFindById;
  let origCreate;
  let origFind;
  let origFindOne;
  let origFindOneAndUpdate;
  let origFindOneAndDelete;
  let store;
  let userAId;
  let userBId;
  let cookieHeaderA;
  const csrfToken = 'a'.repeat(64);

  beforeEach(() => {
    store = [];
    userAId = new mongoose.Types.ObjectId();
    userBId = new mongoose.Types.ObjectId();

    const tokenA = jwt.sign({ sub: String(userAId), role: 'user' }, getJwtSecret(), {
      algorithm: 'HS256',
      expiresIn: '1h',
    });
    cookieHeaderA = [`${AUTH_COOKIE_NAME}=${tokenA}`, `${CSRF_COOKIE_NAME}=${csrfToken}`];

    origReadyStateDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    origUserFindById = User.findById;
    User.findById = (id) => ({
      lean: async () => {
        if (String(id) === String(userAId)) {
          return {
            _id: userAId,
            name: 'User A',
            email: 'a@example.com',
            role: 'user',
            status: 'active',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        }
        return null;
      },
    });

    origCreate = SavedReport.create;
    origFind = SavedReport.find;
    origFindOne = SavedReport.findOne;
    origFindOneAndUpdate = SavedReport.findOneAndUpdate;
    origFindOneAndDelete = SavedReport.findOneAndDelete;

    SavedReport.create = async (doc) => {
      const id = new mongoose.Types.ObjectId();
      const now = new Date().toISOString();
      const record = {
        _id: id,
        ...doc,
        createdAt: now,
        updatedAt: now,
        toObject() {
          return { ...this };
        },
      };
      store.push(record);
      return record;
    };

    const matchesFilter = (rec, filter = {}) => {
      if (filter._id && String(rec._id) !== String(filter._id)) return false;
      if (filter.userId && String(rec.userId) !== String(filter.userId)) return false;
      if (filter.reportName?.$regex) {
        const re = new RegExp(filter.reportName.$regex, filter.reportName.$options || '');
        if (!re.test(rec.reportName)) return false;
      }
      return true;
    };

    SavedReport.find = (filter = {}) => {
      const results = store.filter((r) => matchesFilter(r, filter));
      return {
        sort(sortObj) {
          const dir = sortObj?.createdAt === 1 ? 1 : -1;
          results.sort((a, b) => (a.createdAt < b.createdAt ? -dir : a.createdAt > b.createdAt ? dir : 0));
          return {
            lean: async () => results,
          };
        },
      };
    };

    SavedReport.findOne = (filter = {}) => ({
      lean: async () => store.find((r) => matchesFilter(r, filter)) || null,
    });

    SavedReport.findOneAndUpdate = (filter, update) => ({
      lean: async () => {
        const item = store.find((r) => matchesFilter(r, filter));
        if (!item) return null;
        item.reportName = update.$set.reportName;
        item.updatedAt = new Date().toISOString();
        return item;
      },
    });

    SavedReport.findOneAndDelete = (filter) => ({
      lean: async () => {
        const idx = store.findIndex((r) => matchesFilter(r, filter));
        if (idx === -1) return null;
        const [removed] = store.splice(idx, 1);
        return removed;
      },
    });
  });

  afterEach(() => {
    if (origReadyStateDesc) {
      Object.defineProperty(mongoose.connection, 'readyState', origReadyStateDesc);
    } else {
      delete mongoose.connection.readyState;
    }
    User.findById = origUserFindById;
    SavedReport.create = origCreate;
    SavedReport.find = origFind;
    SavedReport.findOne = origFindOne;
    SavedReport.findOneAndUpdate = origFindOneAndUpdate;
    SavedReport.findOneAndDelete = origFindOneAndDelete;
  });

  it('requires authentication and valid CSRF token on report mutations', async () => {
    const noAuth = await request(app).get('/api/reports');
    assert.equal(noAuth.statusCode, 401);

    const noCsrf = await request(app)
      .post('/api/reports')
      .set('Cookie', cookieHeaderA)
      .send({ reportName: 'Client A', snapshot: calculateKubera(22, 68, 36, 1) });
    assert.equal(noCsrf.statusCode, 403);
  });

  it('validates reportName and snapshot fields on POST /api/reports', async () => {
    const emptyName = await request(app)
      .post('/api/reports')
      .set('Cookie', cookieHeaderA)
      .set('X-CSRF-Token', csrfToken)
      .send({
        reportName: '   ',
        snapshot: calculateKubera(22, 68, 36, 1),
      });
    assert.equal(emptyName.statusCode, 422);

    const missingSnapshot = await request(app)
      .post('/api/reports')
      .set('Cookie', cookieHeaderA)
      .set('X-CSRF-Token', csrfToken)
      .send({ reportName: 'Client A' });
    assert.equal(missingSnapshot.statusCode, 422);
  });

  it('rejects invalid ObjectId on GET/PATCH/DELETE /api/reports/:id', async () => {
    const rGet = await request(app).get('/api/reports/not-an-id').set('Cookie', cookieHeaderA);
    assert.equal(rGet.statusCode, 400);

    const rPatch = await request(app)
      .patch('/api/reports/not-an-id')
      .set('Cookie', cookieHeaderA)
      .set('X-CSRF-Token', csrfToken)
      .send({ reportName: 'X' });
    assert.equal(rPatch.statusCode, 400);

    const rDel = await request(app)
      .delete('/api/reports/not-an-id')
      .set('Cookie', cookieHeaderA)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(rDel.statusCode, 400);
  });

  it('enforces ownership on CRUD, ignores client userId, and isolates other users reports', async () => {
    // Seed a report belonging to User B
    const foreignId = new mongoose.Types.ObjectId();
    store.push({
      _id: foreignId,
      userId: userBId,
      reportName: 'User B Private Report',
      ...calculateKubera(22, 60, 36, 1),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const snapshot = calculateKubera(22, 68, 36, 1);
    const create1 = await request(app)
      .post('/api/reports')
      .set('Cookie', cookieHeaderA)
      .set('X-CSRF-Token', csrfToken)
      .send({
        reportName: 'Sharma Residence',
        userId: String(userBId), // must be ignored!
        snapshot,
      });
    assert.equal(create1.statusCode, 201);
    const id1 = create1.body.report.id;
    assert.equal(create1.body.report.userId, String(userAId));

    // User A only sees their own report
    const listAll = await request(app).get('/api/reports').set('Cookie', cookieHeaderA);
    assert.equal(listAll.statusCode, 200);
    assert.equal(listAll.body.total, 1);
    assert.equal(listAll.body.reports[0].reportName, 'Sharma Residence');

    // User A cannot open, rename, or delete User B's report
    const foreignGet = await request(app).get(`/api/reports/${foreignId}`).set('Cookie', cookieHeaderA);
    assert.equal(foreignGet.statusCode, 404);

    const foreignPatch = await request(app)
      .patch(`/api/reports/${foreignId}`)
      .set('Cookie', cookieHeaderA)
      .set('X-CSRF-Token', csrfToken)
      .send({ reportName: 'Hacked' });
    assert.equal(foreignPatch.statusCode, 404);

    const foreignDelete = await request(app)
      .delete(`/api/reports/${foreignId}`)
      .set('Cookie', cookieHeaderA)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(foreignDelete.statusCode, 404);

    // User A can open, rename, and delete their own report
    const openRes = await request(app).get(`/api/reports/${id1}`).set('Cookie', cookieHeaderA);
    assert.equal(openRes.statusCode, 200);
    assert.deepEqual(openRes.body.report.calculations, snapshot.calculations);

    const renameRes = await request(app)
      .patch(`/api/reports/${id1}`)
      .set('Cookie', cookieHeaderA)
      .set('X-CSRF-Token', csrfToken)
      .send({ reportName: 'Sharma East Plot' });
    assert.equal(renameRes.statusCode, 200);
    assert.equal(renameRes.body.report.reportName, 'Sharma East Plot');

    const delRes = await request(app)
      .delete(`/api/reports/${id1}`)
      .set('Cookie', cookieHeaderA)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(delRes.statusCode, 200);
    assert.equal(delRes.body.deleted, true);
  });
});
