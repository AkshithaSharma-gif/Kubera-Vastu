import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  KuberaDecimal,
  PyDecimal,
  normalizeKuberaResult,
  applyDecimalRule,
  toExactDecimal,
} from '../../server/src/calculations/rounding.js';

describe('TestZeroRule', () => {
  it('test_zero_becomes_one', () => {
    assert.equal(normalizeKuberaResult(0), 1);
    assert.equal(normalizeKuberaResult(new KuberaDecimal('0')), 1);
  });

  it('test_non_zero_preserves_value', () => {
    assert.equal(normalizeKuberaResult(1), 1);
    assert.equal(normalizeKuberaResult(2), 2);
    assert.equal(normalizeKuberaResult(3), 3);
    assert.equal(normalizeKuberaResult(27), 27);
    assert.equal(normalizeKuberaResult(99), 99);
  });
});

describe('TestDecimalRule', () => {
  it('test_exact_integers', () => {
    assert.equal(applyDecimalRule(1), 1);
    assert.equal(applyDecimalRule(2), 2);
    assert.equal(applyDecimalRule(5), 5);
    assert.equal(applyDecimalRule(99), 99);
    assert.equal(applyDecimalRule('5'), 5);
    assert.equal(applyDecimalRule(new KuberaDecimal('5')), 5);
  });

  it('test_float_exact_integers', () => {
    assert.equal(applyDecimalRule(5.0), 5);
    assert.equal(applyDecimalRule(1.0), 1);
    assert.equal(applyDecimalRule(new KuberaDecimal('5.0000')), 5);
  });

  it('test_specified_examples', () => {
    assert.equal(applyDecimalRule(new KuberaDecimal('1')), 1);
    assert.equal(applyDecimalRule(new KuberaDecimal('2')), 2);
    assert.equal(applyDecimalRule(new KuberaDecimal('2.99997')), 3);
    assert.equal(applyDecimalRule(new KuberaDecimal('1.00002')), 2);
    assert.equal(applyDecimalRule(new KuberaDecimal('4.25')), 5);
    assert.equal(applyDecimalRule(new KuberaDecimal('5.00001')), 6);
    assert.equal(applyDecimalRule(new KuberaDecimal('5.99999')), 6);
  });

  it('test_floating_point_safety', () => {
    assert.equal(applyDecimalRule(4.25), 5);
    assert.equal(applyDecimalRule(2.99997), 3);
    assert.equal(applyDecimalRule(1.00002), 2);
    assert.equal(toExactDecimal('3.0000000000000004').toString(), '3.0000000000000004');
  });

  it('test_python_decimal_string_formatting_and_trailing_zeros', () => {
    assert.equal(PyDecimal.from('22.0').toString(), '22.0');
    assert.equal(PyDecimal.from('11880.0').div('120').toString(), '99.0');
    assert.equal(PyDecimal.from('11880').div('120').toString(), '99');
    assert.equal(PyDecimal.from('11970').div('120').toString(), '99.75');
    assert.equal(
      PyDecimal.from('1331.166666666666666666666667').times('9').div('120').toString(),
      '99.83750000000000000000000'
    );
    assert.equal(PyDecimal.from('0.0000001').toString(), '1E-7');
    assert.equal(PyDecimal.from('0.000001').toString(), '0.000001');
  });

  it('test_python_decimal_integral_exponent_and_mod_division_impossible', () => {
    assert.equal(PyDecimal.from('1.5E+2').floor().toString(), '1.5E+2');
    assert.equal(PyDecimal.from('1.5E+2').ceil().toString(), '1.5E+2');
    assert.equal(PyDecimal.from('1.5E+2').trunc().toString(), '1.5E+2');
    assert.equal(PyDecimal.from('0E+5').floor().toString(), '0E+5');

    assert.equal(PyDecimal.from('6.99e28').mod('7').toString(), '5');
    assert.throws(() => PyDecimal.from('7e28').mod('7'), /DivisionImpossible/);
  });
});
