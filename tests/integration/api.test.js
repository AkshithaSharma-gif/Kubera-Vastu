import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import app from '../../server/src/app.js';
import { KuberaDecimal } from '../../server/src/calculations/rounding.js';

const require = createRequire(new URL('../../server/package.json', import.meta.url));
const request = require('supertest');

describe('Kubera V1 API Integration Tests', () => {
  it('test_root_endpoint', async () => {
    const res = await request(app).get('/');
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
      app: 'Kubera V1 Vastu Calculator',
      docs: '/docs',
      api: '/api/calculate',
    });
  });

  it('test_health_endpoint', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'Kubera V1 Vastu Calculator');
  });

  it('test_calculate_valid_payload', async () => {
    const res = await request(app).post('/api/calculate').send({
      length: 22,
      breadth: 60,
      height: 36,
    });
    assert.equal(res.statusCode, 200);
    const data = res.body;

    assert.equal(data.inputs.length, 22.0);
    assert.equal(data.inputs.breadth, 60.0);
    assert.equal(data.inputs.height, 36.0);
    assert.equal(data.inputs.nakshatra, 1);

    const calcs = data.calculations;
    assert.equal(calcs.area, 60);
    assert.equal(calcs.dhanam, 1);
    assert.equal(calcs.runam, 1);
    assert.equal(calcs.vaaram, 1);
    assert.equal(calcs.tithi, 1);
    assert.equal(calcs.nakshatram, 21);
    assert.equal(data.nakshatra_name, 'Uttara Ashadha');
    assert.equal(calcs.yoni, 4);
    assert.equal(calcs.amsam, 6);
    assert.equal(calcs.aaya, 4);
    assert.equal(calcs.age, 60);

    assert.equal(data.details.length, 10);
    const names = data.details.map((d) => d.name);
    for (const expectedName of [
      'Area',
      'Dhanam',
      'Runam',
      'Vaaram',
      'Tithi',
      'Nakshatram',
      'Yoni',
      'Amsam',
      'Aaya',
      'Age',
    ]) {
      assert.ok(names.includes(expectedName));
    }
  });

  it('test_calculate_mandatory_22_68_screenshot_case', async () => {
    const res = await request(app).post('/api/calculate').send({
      length: 22,
      breadth: 68,
      height: 36,
      nakshatra: 1,
    });
    assert.equal(res.statusCode, 200);
    const { calculations: c, details } = res.body;

    assert.equal(c.area, 66);
    assert.equal(c.dhanam, 1);
    assert.equal(c.runam, 4);
    assert.equal(c.vaaram, 6);
    assert.equal(c.tithi, 6);
    assert.equal(c.nakshatram, 15);
    assert.equal(res.body.nakshatra_name, 'Swati');
    assert.equal(c.yoni, 6);
    assert.equal(c.amsam, 3);
    assert.equal(c.aaya, 2);
    assert.equal(c.age, 114);

    assert.equal(details[0].formula, '2 × (Length + Breadth) / 2.75');
    assert.ok(Math.abs(details[0].raw_result - 65.45454545454545) < 1e-12);
    assert.equal(details[0].final_result, 66);
    assert.equal(details[2].formula, '(Area × 9) % 10');
    assert.equal(details[6].name, 'Yoni');
    assert.equal(details[6].formula, '(Area × 3) % 8');
    assert.equal(details[7].name, 'Amsam');
    assert.equal(details[7].formula, '(Area × 4) % 9');
  });

  it('test_calculate_parity_regression_cases', async () => {
    const smallRes = await request(app).post('/api/calculate').send({
      length: 0.1,
      breadth: 0.1,
      height: 1,
      nakshatra: 1,
    });
    assert.equal(smallRes.statusCode, 200);
    // 2 * (0.1 + 0.1) / 2.75 = 0.4 / 2.75 = 0.145454... -> Area = 1
    assert.equal(smallRes.body.calculations.area, 1);
    assert.equal(smallRes.body.calculations.dhanam, 8);
    assert.equal(smallRes.body.calculations.runam, 9);
    assert.equal(smallRes.body.calculations.vaaram, 2);
    assert.equal(smallRes.body.calculations.tithi, 6);
    assert.equal(smallRes.body.calculations.nakshatram, 8);
    assert.equal(smallRes.body.calculations.yoni, 3);
    assert.equal(smallRes.body.calculations.amsam, 4);
    assert.equal(smallRes.body.calculations.aaya, 1);
    assert.equal(smallRes.body.calculations.age, 9);

    const divImpossibleRes = await request(app).post('/api/calculate').send({
      length: '100000000000000000000000000000',
      breadth: '1',
      height: '10',
      nakshatra: 1,
    });
    assert.equal(divImpossibleRes.statusCode, 500);
    assert.equal(
      divImpossibleRes.body.detail,
      'An error occurred while calculating Kubera Vastu metrics.'
    );
  });

  it('test_calculate_validation_zero', async () => {
    const r1 = await request(app).post('/api/calculate').send({ length: 0, breadth: 60, height: 36 });
    assert.equal(r1.statusCode, 422);

    const r2 = await request(app).post('/api/calculate').send({ length: 22, breadth: 0, height: 36 });
    assert.equal(r2.statusCode, 422);

    const r3 = await request(app).post('/api/calculate').send({ length: 22, breadth: 60, height: 0 });
    assert.equal(r3.statusCode, 422);
  });

  it('test_calculate_validation_negative', async () => {
    const res = await request(app).post('/api/calculate').send({
      length: -10,
      breadth: 60,
      height: 36,
    });
    assert.equal(res.statusCode, 422);
  });

  it('test_calculate_validation_missing_fields', async () => {
    const res = await request(app).post('/api/calculate').send({
      length: 22,
      breadth: 60,
    });
    assert.equal(res.statusCode, 422);
  });

  it('test_calculate_validation_invalid_strings', async () => {
    const res = await request(app).post('/api/calculate').send({
      length: 'abc',
      breadth: 60,
      height: 36,
    });
    assert.equal(res.statusCode, 422);
  });

  it('test_calculate_validation_nakshatra_bounds_and_type', async () => {
    const rLow = await request(app)
      .post('/api/calculate')
      .send({ length: 22, breadth: 60, height: 36, nakshatra: 0 });
    assert.equal(rLow.statusCode, 422);

    const rHigh = await request(app)
      .post('/api/calculate')
      .send({ length: 22, breadth: 60, height: 36, nakshatra: 28 });
    assert.equal(rHigh.statusCode, 422);

    const rFloat = await request(app)
      .post('/api/calculate')
      .send({ length: 22, breadth: 60, height: 36, nakshatra: 1.5 });
    assert.equal(rFloat.statusCode, 422);

    const rBool = await request(app)
      .post('/api/calculate')
      .send({ length: true, breadth: 60, height: 36 });
    assert.equal(rBool.statusCode, 422);
  });

  it('test_cors_headers', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'http://127.0.0.1:5173');
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['access-control-allow-origin'], 'http://127.0.0.1:5173');
    assert.equal(res.headers['access-control-allow-credentials'], 'true');
  });
});
