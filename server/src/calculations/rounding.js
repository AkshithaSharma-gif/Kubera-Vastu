/**
 * Kubera rounding and normalization rules.
 * Uses PyDecimal (decimal.js with precision=28, ROUND_HALF_EVEN + IBM Decimal exponent tracking).
 */

import { KuberaDecimal, PyDecimal } from './pyDecimal.js';

export { KuberaDecimal, PyDecimal };

/**
 * Safely convert any input value to an exact PyDecimal without binary float artifacts.
 * @param {PyDecimal|Decimal|number|string} val
 * @returns {PyDecimal}
 */
export function toExactDecimal(val) {
  return PyDecimal.from(val);
}

/**
 * Kubera Zero Rule:
 * If raw result == 0, final result is 1.
 * Otherwise, returns the truncated integer value (matching Python int(value)).
 * @param {PyDecimal|Decimal|number|string} value
 * @returns {number}
 */
export function normalizeKuberaResult(value) {
  const dec = toExactDecimal(value);
  const intVal = dec.trunc().toNumber();
  if (intVal === 0) {
    return 1;
  }
  return intVal;
}

/**
 * Kubera Decimal Rule:
 * IF result is mathematically a whole number:
 *   preserve the whole number.
 * IF result has a non-zero decimal component:
 *   use the next whole number (ceiling).
 * @param {PyDecimal|Decimal|number|string} value
 * @returns {number}
 */
export function applyDecimalRule(value) {
  const dec = toExactDecimal(value);
  if (dec.isInteger()) {
    return dec.toNumber();
  }
  return dec.ceil().toNumber();
}
