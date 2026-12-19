/**
 * Request validation middleware mirroring Pydantic V2 CalculationInput rules.
 *
 * Rules:
 * - length: Decimal > 0 (required)
 * - breadth: Decimal > 0 (required)
 * - height: Decimal > 0 (required; validated & recorded, unused in V1 formulas)
 * - nakshatra: Optional integer 1..27 (defaults to 1 when omitted or null)
 */

import { toExactDecimal } from '../calculations/rounding.js';

const ZERO = toExactDecimal('0');

function validatePositiveDecimal(body, field, errors) {
  const raw = body[field];

  if (raw === undefined || raw === null) {
    errors.push({
      type: 'missing',
      loc: ['body', field],
      msg: 'Field required',
    });
    return null;
  }

  if (typeof raw === 'boolean' || (typeof raw !== 'number' && typeof raw !== 'string')) {
    errors.push({
      type: 'decimal_type',
      loc: ['body', field],
      msg: 'Decimal input should be an integer, float, string or Decimal object',
    });
    return null;
  }

  let dec;
  try {
    dec = toExactDecimal(raw);
  } catch {
    errors.push({
      type: 'decimal_parsing',
      loc: ['body', field],
      msg: 'Input should be a valid decimal',
    });
    return null;
  }

  if (!dec.gt(ZERO)) {
    errors.push({
      type: 'greater_than',
      loc: ['body', field],
      msg: 'Input should be greater than 0',
    });
    return null;
  }

  return dec;
}

function validateNakshatra(body, errors) {
  const raw = body.nakshatra;

  if (raw === undefined || raw === null) {
    return 1;
  }

  if (typeof raw === 'boolean') {
    errors.push({
      type: 'int_type',
      loc: ['body', 'nakshatra'],
      msg: 'Input should be a valid integer',
    });
    return null;
  }

  let num;
  if (typeof raw === 'number') {
    if (!Number.isInteger(raw)) {
      errors.push({
        type: 'int_from_float',
        loc: ['body', 'nakshatra'],
        msg: 'Input should be a valid integer, got a number with a fractional part',
      });
      return null;
    }
    num = raw;
  } else if (typeof raw === 'string' && /^[+-]?\d+$/.test(raw.trim())) {
    num = Number(raw.trim());
  } else {
    errors.push({
      type: 'int_parsing',
      loc: ['body', 'nakshatra'],
      msg: 'Input should be a valid integer',
    });
    return null;
  }

  if (num < 1) {
    errors.push({
      type: 'greater_than_equal',
      loc: ['body', 'nakshatra'],
      msg: 'Input should be greater than or equal to 1',
    });
    return null;
  }

  if (num > 27) {
    errors.push({
      type: 'less_than_equal',
      loc: ['body', 'nakshatra'],
      msg: 'Input should be less than or equal to 27',
    });
    return null;
  }

  return num;
}

export function validateCalculationInput(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(422).json({
      detail: [
        {
          type: 'model_type',
          loc: ['body'],
          msg: 'Input should be a valid dictionary or object',
        },
      ],
    });
  }

  const errors = [];
  const length = validatePositiveDecimal(body, 'length', errors);
  const breadth = validatePositiveDecimal(body, 'breadth', errors);
  const height = validatePositiveDecimal(body, 'height', errors);
  const nakshatra = validateNakshatra(body, errors);

  if (errors.length > 0) {
    return res.status(422).json({ detail: errors });
  }

  req.validatedInput = {
    length,
    breadth,
    height,
    nakshatra,
  };
  return next();
}
