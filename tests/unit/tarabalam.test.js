import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { KuberaDecimal } from '../../server/src/calculations/rounding.js';
import {
  TARA_MAP,
  SUITABLE_TARAS,
  NOT_SUITABLE_TARAS,
} from '../../server/src/calculations/mappings.js';
import {
  calculateTarabalam,
  findRecommendedDimensions,
} from '../../server/src/calculations/tarabalam.js';
import {
  calculateArea,
  calculateKubera,
  calculateAaya,
  calculateDhanam,
  calculateRunam,
} from '../../server/src/calculations/kubera.js';

describe('TestTarabalamClassification', () => {
  it('test_all_nine_tara_classifications', () => {
    const expected = {
      1: ['Janma', false],
      2: ['Sampat', true],
      3: ['Vipat', false],
      4: ['Kshema', true],
      5: ['Pratyak', false],
      6: ['Sadhana', true],
      7: ['Naidhana', false],
      8: ['Mitra', true],
      9: ['Param Mitra', true],
    };

    for (const [taraNumStr, [expectedName, expectedSuitable]] of Object.entries(expected)) {
      const taraNum = Number(taraNumStr);
      assert.ok(taraNum in TARA_MAP);
      const info = TARA_MAP[taraNum];
      assert.equal(info.name, expectedName);
      assert.equal(info.suitable, expectedSuitable);
      if (expectedSuitable) {
        assert.ok(SUITABLE_TARAS.has(taraNum));
      } else {
        assert.ok(NOT_SUITABLE_TARAS.has(taraNum));
      }
    }
  });

  it('test_cyclic_nakshatra_counting', () => {
    // 1. Input = 27 (Revati), Target = 1 (Ashwini)
    const tara27_1 = calculateTarabalam(27, 1);
    assert.equal(tara27_1.tara_count, 2);
    assert.equal(tara27_1.tara_number, 2);
    assert.equal(tara27_1.tara_name, 'Sampat');
    assert.equal(tara27_1.suitable, true);

    // 2. Input = 1 (Ashwini), Target = 1 (Ashwini)
    const tara1_1 = calculateTarabalam(1, 1);
    assert.equal(tara1_1.tara_count, 1);
    assert.equal(tara1_1.tara_number, 1);
    assert.equal(tara1_1.tara_name, 'Janma');
    assert.equal(tara1_1.suitable, false);

    // 3. Input = 1, Target = 27
    const tara1_27 = calculateTarabalam(1, 27);
    assert.equal(tara1_27.tara_count, 27);
    assert.equal(tara1_27.tara_number, 9);
    assert.equal(tara1_27.tara_name, 'Param Mitra');
    assert.equal(tara1_27.suitable, true);

    // 4. Input = 20, Target = 5
    const tara20_5 = calculateTarabalam(20, 5);
    assert.equal(tara20_5.tara_count, 13);
    assert.equal(tara20_5.tara_number, 4);
    assert.equal(tara20_5.tara_name, 'Kshema');
    assert.equal(tara20_5.suitable, true);
  });
});

describe('TestRecommendationEngine', () => {
  it('test_recommendation_constraints', () => {
    const userL = new KuberaDecimal('22.0');
    const userB = new KuberaDecimal('60.0');
    const recs = findRecommendedDimensions(userL, userB, 1, 10);

    assert.ok(recs.length > 0);
    assert.ok(recs.length <= 10);

    for (const rec of recs) {
      assert.ok(new KuberaDecimal(String(rec.length)).lte(userL));
      assert.ok(new KuberaDecimal(String(rec.breadth)).lte(userB));
      assert.ok(SUITABLE_TARAS.has(rec.tara_number));
      assert.ok(!NOT_SUITABLE_TARAS.has(rec.tara_number));
      assert.equal(rec.suitable, true);
    }
  });

  it('test_recommendation_ranking_deterministic', () => {
    const userL = new KuberaDecimal('22.0');
    const userB = new KuberaDecimal('60.0');
    const recs = findRecommendedDimensions(userL, userB, 1, 10);

    for (let i = 0; i < recs.length - 1; i++) {
      const currArea = new KuberaDecimal(String(recs[i].area));
      const nextArea = new KuberaDecimal(String(recs[i + 1].area));
      assert.ok(currArea.gte(nextArea));
      if (currArea.eq(nextArea)) {
        const currL = new KuberaDecimal(String(recs[i].length));
        const nextL = new KuberaDecimal(String(recs[i + 1].length));
        assert.ok(currL.gte(nextL));
      }
    }
  });

  it('test_recommendation_decimal_increments', () => {
    const userL = new KuberaDecimal('15.5');
    const userB = new KuberaDecimal('25.3');
    const recs = findRecommendedDimensions(userL, userB, 3, 5);

    for (const rec of recs) {
      const lDec = new KuberaDecimal(String(rec.length)).times(10);
      const bDec = new KuberaDecimal(String(rec.breadth)).times(10);
      assert.ok(lDec.isInteger());
      assert.ok(bDec.isInteger());
    }
  });

  it('test_full_calculation_with_tarabalam', () => {
    const resp = calculateKubera(22, 60, 36, 1);

    assert.equal(resp.calculations.area, 60);
    assert.equal(resp.calculations.dhanam, 1);
    assert.equal(resp.calculations.runam, 1);
    assert.equal(resp.calculations.vaaram, 1);
    assert.equal(resp.calculations.tithi, 1);
    assert.equal(resp.calculations.nakshatram, 21);
    assert.equal(resp.nakshatra_name, 'Uttara Ashadha');
    assert.equal(resp.calculations.yoni, 4);
    assert.equal(resp.calculations.amsam, 6);
    assert.equal(resp.calculations.aaya, 4);
    assert.equal(resp.calculations.age, 60);

    assert.ok(resp.tarabalam !== null);
    assert.equal(resp.tarabalam.input_nakshatra, 1);
    assert.equal(resp.tarabalam.input_nakshatra_name, 'Ashwini');
    assert.equal(resp.tarabalam.target_nakshatra, 21);
    assert.equal(resp.tarabalam.target_nakshatra_name, 'Uttara Ashadha');
    assert.equal(resp.tarabalam.tara_count, 21);
    assert.equal(resp.tarabalam.tara_number, 3);
    assert.equal(resp.tarabalam.tara_name, 'Vipat');
    assert.equal(resp.tarabalam.suitable, false);

    assert.ok(resp.recommendations.length > 0);
    for (const rec of resp.recommendations) {
      assert.equal(rec.suitable, true);
      assert.ok([2, 4, 6, 8, 9].includes(rec.tara_number));
      assert.ok(new KuberaDecimal(String(rec.length)).lte(new KuberaDecimal('22')));
      assert.ok(new KuberaDecimal(String(rec.breadth)).lte(new KuberaDecimal('60')));
      assert.ok(Number.isInteger(rec.aaya));
      assert.ok(Number.isInteger(rec.dhanam));
      assert.ok(Number.isInteger(rec.runam));
    }
  });

  it('test_full_calculation_22_68_tarabalam', () => {
    const resp = calculateKubera(22, 68, 36, 1);
    assert.equal(resp.calculations.area, 66);
    assert.equal(resp.tarabalam.target_nakshatra, 15);
    assert.equal(resp.tarabalam.target_nakshatra_name, 'Swati');
    assert.equal(resp.tarabalam.tara_count, 15);
    assert.equal(resp.tarabalam.tara_number, 6);
    assert.equal(resp.tarabalam.tara_name, 'Sadhana');
    assert.equal(resp.tarabalam.suitable, true);
    assert.equal(resp.recommendations[0].length, 22);
    assert.equal(resp.recommendations[0].breadth, 68);
    assert.equal(resp.recommendations[0].area, 66);
    assert.equal(resp.recommendations[0].runam, 4);
  });

  it('test_recommendation_aaya_dhanam_runam_exact_match', () => {
    const userL = new KuberaDecimal('22.0');
    const userB = new KuberaDecimal('60.0');
    const recs = findRecommendedDimensions(userL, userB, 1, 10);

    assert.ok(recs.length > 0);
    for (const rec of recs) {
      const { area: recArea } = calculateArea(String(rec.length), String(rec.breadth));
      assert.equal(rec.area, recArea.toNumber());

      const expectedAaya = calculateAaya(recArea).value;
      const expectedDhanam = calculateDhanam(recArea).value;
      const expectedRunam = calculateRunam(recArea).value;

      assert.equal(rec.aaya, expectedAaya);
      assert.equal(rec.dhanam, expectedDhanam);
      assert.equal(rec.runam, expectedRunam);
    }
  });
});
