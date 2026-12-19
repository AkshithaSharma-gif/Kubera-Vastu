import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { KuberaDecimal } from '../../server/src/calculations/rounding.js';
import {
  calculateArea,
  calculateDhanam,
  calculateRunam,
  calculateVaaram,
  calculateTithi,
  calculateNakshatram,
  calculateYoni,
  calculateAmsam,
  calculateAaya,
  calculateAge,
  calculateKubera,
} from '../../server/src/calculations/kubera.js';
import { NAKSHATRA_MAP } from '../../server/src/calculations/mappings.js';

describe('TestMandatoryOriginalScreenshotCase_22_68', () => {
  it('matches all expected values for Length=22, Breadth=68', () => {
    const resp = calculateKubera(22, 68, 36, 1);

    // Area = ceil(2 * (22 + 68) / 2.75) = ceil(65.454545...) = 66
    assert.equal(resp.calculations.area, 66);
    assert.equal(resp.calculations.dhanam, 1);
    assert.equal(resp.calculations.runam, 4);
    assert.equal(resp.calculations.vaaram, 6);
    assert.equal(resp.calculations.tithi, 6);
    assert.equal(resp.calculations.nakshatram, 15);
    assert.equal(resp.nakshatra_name, 'Swati');
    assert.equal(resp.calculations.yoni, 6);
    assert.equal(resp.calculations.amsam, 3);
    assert.equal(resp.calculations.aaya, 2);
    assert.equal(resp.calculations.age, 114);

    // Check intermediate raw values in details
    const byName = Object.fromEntries(resp.details.map((d) => [d.name, d]));
    assert.equal(byName.Area.formula, '2 × (Length + Breadth) / 2.75');
    assert.ok(Math.abs(byName.Area.raw_result - 65.45454545454545) < 1e-12);
    assert.equal(byName.Area.final_result, 66);

    assert.equal(byName.Dhanam.raw_result, 0);
    assert.equal(byName.Dhanam.final_result, 1);

    assert.equal(byName.Runam.formula, '(Area × 9) % 10');
    assert.equal(byName.Runam.raw_result, 4);
    assert.equal(byName.Runam.final_result, 4);

    assert.equal(byName.Vaaram.raw_result, 6);
    assert.equal(byName.Vaaram.final_result, 6);

    assert.equal(byName.Tithi.raw_result, 6);
    assert.equal(byName.Tithi.final_result, 6);

    assert.equal(byName.Nakshatram.raw_result, 15);
    assert.equal(byName.Nakshatram.final_result, 15);

    assert.equal(byName.Yoni.formula, '(Area × 3) % 8');
    assert.equal(byName.Yoni.raw_result, 6);
    assert.equal(byName.Yoni.final_result, 6);

    assert.equal(byName.Amsam.formula, '(Area × 4) % 9');
    assert.equal(byName.Amsam.raw_result, 3);
    assert.equal(byName.Amsam.final_result, 3);

    assert.equal(byName.Aaya.raw_result, 2);
    assert.equal(byName.Aaya.final_result, 2);

    assert.equal(byName.Age.raw_result, 4.95);
    assert.equal(byName.Age.final_result, 114);
  });
});

describe('TestMandatoryTestCase1', () => {
  it('test_full_calculation_22_60_36', () => {
    // 2 * (22 + 60) / 2.75 = 164 / 2.75 = 59.6363... -> 60
    const resp = calculateKubera(22, 60, 36);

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
  });

  it('test_individual_area_cases', () => {
    const { area: a1, item: d1 } = calculateArea(22, 68);
    assert.ok(a1.eq(new KuberaDecimal('66')));
    assert.equal(d1.final_result, 66);

    // Exact whole number case: 2 * (1 + 4.5) / 2.75 = 11 / 2.75 = 4
    const { area: a2, item: d2 } = calculateArea(1, 4.5);
    assert.ok(a2.eq(new KuberaDecimal('4')));
    assert.equal(d2.raw_result, 4);
    assert.equal(d2.final_result, 4);
  });

  it('test_individual_dhanam_mandatory_case', () => {
    const { value, item } = calculateDhanam(66);
    assert.equal(value, 1);
    assert.equal(item.raw_result, 0);
    assert.equal(item.final_result, 1);
  });

  it('test_individual_runam_mandatory_case', () => {
    // (66 * 9) % 10 = 594 % 10 = 4
    const { value, item } = calculateRunam(66);
    assert.equal(value, 4);
    assert.equal(item.raw_result, 4);
    assert.equal(item.final_result, 4);
  });

  it('test_individual_vaaram_mandatory_case', () => {
    // (66 * 9) % 7 = 594 % 7 = 6
    const { value, item } = calculateVaaram(66);
    assert.equal(value, 6);
    assert.equal(item.raw_result, 6);
    assert.equal(item.final_result, 6);
  });

  it('test_individual_tithi_mandatory_case', () => {
    // (66 * 6) % 30 = 396 % 30 = 6
    const { value, item } = calculateTithi(66);
    assert.equal(value, 6);
    assert.equal(item.raw_result, 6);
    assert.equal(item.final_result, 6);
  });

  it('test_individual_nakshatram_mandatory_case', () => {
    // (66 * 8) % 27 = 528 % 27 = 15 (Swati)
    const { value, name, item } = calculateNakshatram(66);
    assert.equal(value, 15);
    assert.equal(name, 'Swati');
    assert.equal(item.final_result, 15);
  });

  it('test_individual_yoni_mandatory_case', () => {
    // (66 * 3) % 8 = 198 % 8 = 6
    const { value, item } = calculateYoni(66);
    assert.equal(value, 6);
    assert.equal(item.raw_result, 6);
    assert.equal(item.final_result, 6);
  });

  it('test_individual_amsam_mandatory_case', () => {
    // (66 * 4) % 9 = 264 % 9 = 3
    const { value, item } = calculateAmsam(66);
    assert.equal(value, 3);
    assert.equal(item.raw_result, 3);
    assert.equal(item.final_result, 3);
  });

  it('test_individual_aaya_mandatory_case', () => {
    // (1320 * 9) % 8 = 11880 % 8 = 0 -> 1
    const { value, item } = calculateAaya(1320);
    assert.equal(value, 1);
    assert.equal(item.raw_result, 0);
    assert.equal(item.final_result, 1);
  });

  it('test_individual_age_mandatory_case', () => {
    // (66 * 9) / 120 = 4.95 -> 0.95 * 120 = 114
    const { value, item } = calculateAge(66);
    assert.equal(value, 114);
    assert.equal(item.raw_result, 4.95);
    assert.equal(item.final_result, 114);
  });
});

describe('TestAgeCalculationRules', () => {
  it('test_exact_integer_age', () => {
    const { value, item } = calculateAge(1320);
    assert.equal(item.raw_result, 99);
    assert.equal(value, 0);
  });

  it('test_age_quarter_decimal', () => {
    const area = new KuberaDecimal('11910').div(new KuberaDecimal('9'));
    const { value, item } = calculateAge(area);
    assert.equal(item.raw_result, 99.25);
    assert.equal(value, 30);
  });

  it('test_age_half_decimal', () => {
    const area = new KuberaDecimal('11940').div(new KuberaDecimal('9'));
    const { value, item } = calculateAge(area);
    assert.equal(item.raw_result, 99.5);
    assert.equal(value, 60);
  });

  it('test_age_three_quarter_decimal', () => {
    const { value, item } = calculateAge(1330);
    assert.equal(item.raw_result, 99.75);
    assert.equal(value, 90);
  });

  it('test_age_very_small_decimal_portion', () => {
    const area = new KuberaDecimal('11880.012').div(new KuberaDecimal('9'));
    const { value, finalCalc, item } = calculateAge(area);
    assert.equal(item.raw_result, 99.0001);
    assert.ok(finalCalc.eq(new KuberaDecimal('0.012')));
    assert.equal(value, '0.01200000000000000000000');
  });

  it('test_age_fractional_100_point_5', () => {
    const area = new KuberaDecimal('11980.5').div(new KuberaDecimal('9'));
    const { value, item } = calculateAge(area);
    assert.equal(item.raw_result, 99.8375);
    assert.equal(value, '100.50000000000000000000000');
  });

  it('test_age_preserves_exact_decimal_string_and_28_digit_precision', () => {
    const small = calculateAge('0.01');
    assert.equal(small.value, '0.09000');
    assert.equal(small.item.final_result, '0.09000');

    const sci = calculateAge('0.0000001');
    assert.equal(sci.value, '9.000E-7');

    const thirds = calculateAge('9.999999999999999999999999999');
    assert.equal(thirds.value, '89.99999999999999999999999999');
  });
});

describe('TestAayamCalculationRules', () => {
  it('test_whole_numbers', () => {
    assert.equal(calculateAaya(1).value, 1);
    assert.equal(calculateAaya(2).value, 2);
  });

  it('test_decimal_ceiling_values', () => {
    const area201 = new KuberaDecimal('2.01').div(new KuberaDecimal('9'));
    const r1 = calculateAaya(area201);
    assert.equal(r1.item.raw_result, 2.01);
    assert.equal(r1.value, 3);

    const area299 = new KuberaDecimal('2.99').div(new KuberaDecimal('9'));
    const r4 = calculateAaya(area299);
    assert.equal(r4.item.raw_result, 2.99);
    assert.equal(r4.value, 3);
  });

  it('test_zero_rule', () => {
    const { value, item } = calculateAaya(8);
    assert.equal(item.raw_result, 0);
    assert.equal(value, 1);
  });
});

describe('TestRunamCalculationRules', () => {
  it('test_whole_numbers', () => {
    // Runam = (Area * 9) % 10
    assert.equal(calculateRunam(1).value, 9);
    assert.equal(calculateRunam(66).value, 4);
  });

  it('test_decimal_ceiling_values', () => {
    const area201 = new KuberaDecimal('2.01').div(new KuberaDecimal('9'));
    const r1 = calculateRunam(area201);
    assert.equal(r1.item.raw_result, 2.01);
    assert.equal(r1.value, 3);

    const area299 = new KuberaDecimal('2.99').div(new KuberaDecimal('9'));
    const r4 = calculateRunam(area299);
    assert.equal(r4.item.raw_result, 2.99);
    assert.equal(r4.value, 3);
  });

  it('test_zero_rule', () => {
    const { value, item } = calculateRunam(10);
    assert.equal(item.raw_result, 0);
    assert.equal(value, 1);
  });
});

describe('TestYoniAndAmsamCalculationRules', () => {
  it('test_yoni_formula_and_zero_rule', () => {
    // Yoni = (Area * 3) % 8
    assert.equal(calculateYoni(66).value, 6);
    assert.equal(calculateYoni(8).value, 1);
    assert.equal(calculateYoni(3).value, 1);
    assert.equal(calculateYoni(6).value, 2);
  });

  it('test_amsam_formula_and_zero_rule', () => {
    // Amsam = (Area * 4) % 9
    assert.equal(calculateAmsam(66).value, 3);
    assert.equal(calculateAmsam(9).value, 1);
    assert.equal(calculateAmsam(1).value, 4);
  });
});

describe('TestDirectCalculationNoUnitConversion', () => {
  it('test_perimeter_area_calculation_no_unit_conversion', () => {
    const { area } = calculateArea(22, 68);
    assert.ok(area.eq(new KuberaDecimal('66')));
    assert.ok(!area.eq(new KuberaDecimal('1496')));
    assert.ok(!area.eq(new KuberaDecimal('190080')));
  });

  it('test_height_does_not_affect_calculations', () => {
    const res1 = calculateKubera(22, 68, 36);
    const res2 = calculateKubera(22, 68, 100);
    const res3 = calculateKubera(22, 68, 1);

    assert.deepEqual(res1.calculations, res2.calculations);
    assert.deepEqual(res1.calculations, res3.calculations);
  });
});

describe('TestNakshatraMapping', () => {
  it('test_all_27_nakshatras_exist', () => {
    assert.equal(Object.keys(NAKSHATRA_MAP).length, 27);
    assert.equal(NAKSHATRA_MAP[1], 'Ashwini');
    assert.equal(NAKSHATRA_MAP[15], 'Swati');
    assert.equal(NAKSHATRA_MAP[27], 'Revati');
  });

  it('test_nakshatra_formula_modulo_coverage', () => {
    const { value, name } = calculateNakshatram(1);
    assert.equal(value, 8);
    assert.equal(name, 'Pushya');
  });
});

describe('TestFormulaPreservation', () => {
  it('test_dhanam_preserved', () => {
    assert.equal(calculateDhanam(10).value, 8);
  });

  it('test_tithi_preserved', () => {
    assert.equal(calculateTithi(10).value, 1);
    assert.equal(calculateTithi(11).value, 6);
  });

  it('test_vaaram_preserved', () => {
    assert.equal(calculateVaaram(1320).value, 1);
  });

  it('test_decimal_dimensions_perimeter_area', () => {
    // 2 * (10.5 + 20) / 2.75 = 61 / 2.75 = 22.1818... -> 23
    const resp = calculateKubera(new KuberaDecimal('10.5'), 20, 10);
    assert.equal(resp.calculations.area, 23);

    // Exact whole integer: 2 * (1 + 4.5) / 2.75 = 4
    const exactResp = calculateKubera(1, new KuberaDecimal('4.5'), 10);
    assert.equal(exactResp.calculations.area, 4);
  });
});
