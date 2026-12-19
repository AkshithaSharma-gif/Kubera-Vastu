/**
 * Python-compatible Decimal wrapper built on decimal.js.
 *
 * Preserves Python's default Decimal context (precision=28, ROUND_HALF_EVEN)
 * AND exact IBM General Decimal Arithmetic exponent/scale tracking so
 * string formatting (including significant trailing zeros) matches Python's str(Decimal).
 */

import Decimal from 'decimal.js';

export const KuberaDecimal = Decimal.clone({
  precision: 28,
  rounding: Decimal.ROUND_HALF_EVEN,
});

const FullDecimal = Decimal.clone({
  precision: 250,
  rounding: Decimal.ROUND_HALF_EVEN,
});

const DECIMAL_STR_RE = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/;

function naturalExp(d) {
  if (d.isZero()) return 0;
  const expStr = d.toExponential();
  const [mantissa] = expStr.split(/[eE]/);
  const digits = mantissa.replace(/^[+-]/, '').replace('.', '');
  return d.e - (digits.length - 1);
}

function parseExponent(str) {
  const m = DECIMAL_STR_RE.exec(str);
  if (!m) {
    throw new TypeError(`Cannot convert string "${str}" to Decimal`);
  }
  const fracPart = m[3] !== undefined ? m[3] : m[4] || '';
  const sciExp = m[5] !== undefined ? parseInt(m[5], 10) : 0;
  return sciExp - fracPart.length;
}

export class PyDecimal {
  /**
   * @param {Decimal} dec
   * @param {number} exp
   */
  constructor(dec, exp) {
    this.dec = dec;
    this.exp = exp;
  }

  static isPyDecimal(val) {
    return val instanceof PyDecimal;
  }

  static from(val) {
    if (val instanceof PyDecimal) {
      return val;
    }
    if (KuberaDecimal.isDecimal(val)) {
      return new PyDecimal(val, naturalExp(val));
    }
    if (typeof val === 'number') {
      if (!Number.isFinite(val)) {
        throw new TypeError(`Cannot convert non-finite number ${val} to Decimal`);
      }
      const s = String(val);
      return new PyDecimal(new KuberaDecimal(s), parseExponent(s));
    }
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed === '') {
        throw new TypeError('Cannot convert empty string to Decimal');
      }
      const exp = parseExponent(trimmed);
      const dec = new KuberaDecimal(trimmed);
      if (!dec.isFinite()) {
        throw new TypeError(`Cannot convert non-finite string "${val}" to Decimal`);
      }
      return new PyDecimal(dec, exp);
    }
    throw new TypeError(`Cannot convert type ${typeof val} to Decimal`);
  }

  _full() {
    return new FullDecimal(this.toString());
  }

  plus(other) {
    const o = PyDecimal.from(other);
    const preferredExp = Math.min(this.exp, o.exp);
    const exact = this._full().plus(o._full());
    const res = this.dec.plus(o.dec);
    const exp =
      exact.isZero() || exact.e - preferredExp + 1 <= 28 ? preferredExp : res.e - 27;
    return new PyDecimal(res, exp);
  }

  minus(other) {
    const o = PyDecimal.from(other);
    const preferredExp = Math.min(this.exp, o.exp);
    const exact = this._full().minus(o._full());
    const res = this.dec.minus(o.dec);
    const exp =
      exact.isZero() || exact.e - preferredExp + 1 <= 28 ? preferredExp : res.e - 27;
    return new PyDecimal(res, exp);
  }

  times(other) {
    const o = PyDecimal.from(other);
    const preferredExp = this.exp + o.exp;
    const exact = this._full().times(o._full());
    const res = this.dec.times(o.dec);
    const exp =
      exact.isZero() || exact.e - preferredExp + 1 <= 28 ? preferredExp : res.e - 27;
    return new PyDecimal(res, exp);
  }

  div(other) {
    const o = PyDecimal.from(other);
    const preferredExp = this.exp - o.exp;
    const res = this.dec.div(o.dec);
    if (res.isZero()) {
      return new PyDecimal(res, preferredExp);
    }
    const isExact = new FullDecimal(res.toString()).times(o._full()).eq(this._full());
    const exp = isExact ? Math.min(preferredExp, naturalExp(res)) : res.e - 27;
    return new PyDecimal(res, exp);
  }

  mod(other) {
    const o = PyDecimal.from(other);
    if (o.isZero()) {
      throw new Error('Division by zero');
    }
    const intQuotient = this._full().abs().div(o._full().abs()).floor();
    if (!intQuotient.isZero() && intQuotient.e >= 28) {
      throw new Error('DivisionImpossible: quotient exceeds 28 digits');
    }
    const preferredExp = Math.min(this.exp, o.exp);
    const exact = this._full().mod(o._full());
    const res = this.dec.mod(o.dec);
    const exp =
      exact.isZero() || exact.e - preferredExp + 1 <= 28 ? preferredExp : res.e - 27;
    return new PyDecimal(res, exp);
  }

  floor() {
    return new PyDecimal(this.dec.floor(), Math.max(this.exp, 0));
  }

  ceil() {
    return new PyDecimal(this.dec.ceil(), Math.max(this.exp, 0));
  }

  trunc() {
    return new PyDecimal(this.dec.trunc(), Math.max(this.exp, 0));
  }

  isInteger() {
    return this.dec.isInteger();
  }

  isZero() {
    return this.dec.isZero();
  }

  eq(other) {
    return this.dec.eq(PyDecimal.from(other).dec);
  }

  gt(other) {
    return this.dec.gt(PyDecimal.from(other).dec);
  }

  gte(other) {
    return this.dec.gte(PyDecimal.from(other).dec);
  }

  lt(other) {
    return this.dec.lt(PyDecimal.from(other).dec);
  }

  lte(other) {
    return this.dec.lte(PyDecimal.from(other).dec);
  }

  cmp(other) {
    return this.dec.cmp(PyDecimal.from(other).dec);
  }

  toNumber() {
    return this.dec.toNumber();
  }

  /**
   * Canonical key ignoring trailing zeros (matching Python Decimal hash/equality).
   */
  canonicalKey() {
    return this.dec.toString();
  }

  /**
   * Format matching Python's str(Decimal), preserving exact exponent/trailing zeros.
   */
  toString() {
    const adj = this.dec.isZero() ? this.exp : this.dec.e;
    if (this.exp <= 0 && adj >= -6) {
      return this.dec.toFixed(-this.exp);
    }

    const sign = this.dec.isNegative() && !this.dec.isZero() ? '-' : '';
    const absDec = this.dec.abs();
    const numDigits = absDec.isZero() ? 1 : Math.max(1, absDec.e - this.exp + 1);
    const rawDigits = absDec.toFixed(Math.max(0, -this.exp)).replace('.', '');
    // Align scientific coefficient to exact digit tuple
    const coeff =
      this.exp > 0 && !absDec.isZero()
        ? rawDigits.slice(0, Math.max(1, absDec.e - this.exp + 1))
        : rawDigits.replace(/^0+(?=\d)/, '').padEnd(numDigits, '0');

    const formattedCoeff =
      coeff.length > 1 ? `${coeff[0]}.${coeff.slice(1)}` : coeff;
    const expStr = adj >= 0 ? `+${adj}` : `${adj}`;
    return `${sign}${formattedCoeff}E${expStr}`;
  }
}
