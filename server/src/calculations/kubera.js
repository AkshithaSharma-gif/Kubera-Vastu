/**
 * Core calculation engine for Kubera Vastu Calculator.
 */

import {
  normalizeKuberaResult,
  applyDecimalRule,
  toExactDecimal,
} from './rounding.js';
import { getNakshatraName } from './mappings.js';
import { calculateTarabalam, findRecommendedDimensions } from './tarabalam.js';

export const VAARAM_NOTE =
  'Specified expected example says 2, but direct evaluation of the supplied formula ' +
  '(Area × 9) % 7 gives 1. Formula has not been altered.';

const DEC_2 = toExactDecimal('2');
const DEC_2_75 = toExactDecimal('2.75');
const DEC_3 = toExactDecimal('3');
const DEC_4 = toExactDecimal('4');
const DEC_6 = toExactDecimal('6');
const DEC_7 = toExactDecimal('7');
const DEC_8 = toExactDecimal('8');
const DEC_9 = toExactDecimal('9');
const DEC_10 = toExactDecimal('10');
const DEC_12 = toExactDecimal('12');
const DEC_27 = toExactDecimal('27');
const DEC_30 = toExactDecimal('30');
const DEC_120 = toExactDecimal('120');
const DEC_1320 = toExactDecimal('1320');

function toDisplayNumber(dec) {
  return dec.toNumber();
}

/**
 * Calculate Area from Length and Breadth.
 * Formula: Area = 2 × (Length + Breadth) / 2.75
 * Applies Decimal Rule (ceiling if decimal component exists), then Zero Rule (0 -> 1).
 * NOTE: Kubera V1 performs NO unit conversions. Dimensions are used directly as entered.
 */
export function calculateArea(length, breadth) {
  const lDec = toExactDecimal(length);
  const bDec = toExactDecimal(breadth);
  const raw = DEC_2.times(lDec.plus(bDec)).div(DEC_2_75);
  const rawDisplay = toDisplayNumber(raw);

  const ceilingVal = applyDecimalRule(raw);
  const finalVal = normalizeKuberaResult(ceilingVal);
  const area = toExactDecimal(finalVal);

  let extra = 'Direct calculation (no unit conversion applied)';
  if (ceilingVal === 0) {
    extra = 'Zero normalization applied (0 → 1)';
  } else if (!raw.eq(area)) {
    extra = 'Decimal ceiling applied';
  }

  const item = {
    name: 'Area',
    formula: '2 × (Length + Breadth) / 2.75',
    input_value: `${lDec.toString()} × ${bDec.toString()}`,
    raw_result: rawDisplay,
    final_result: finalVal,
    extra_info: extra,
  };
  return { area, item };
}

/**
 * Calculate Dhanam.
 * Formula: Dhanam = (Area × 8) % 12
 * Applies Kubera Zero Rule (0 -> 1).
 */
export function calculateDhanam(area) {
  const areaDec = toExactDecimal(area);
  const raw = areaDec.times(DEC_8).mod(DEC_12);
  const rawInt = toDisplayNumber(raw);
  const finalVal = normalizeKuberaResult(rawInt);

  const item = {
    name: 'Dhanam',
    formula: '(Area × 8) % 12',
    input_value: toDisplayNumber(areaDec),
    raw_result: rawInt,
    final_result: finalVal,
    extra_info: rawInt === 0 ? 'Zero normalization applied (0 → 1)' : null,
  };
  return { value: finalVal, item };
}

function calculateModuloCeilingMetric(area, { name, formula, multiplier, modulus, extraInfoFn }) {
  const areaDec = toExactDecimal(area);
  const raw = areaDec.times(multiplier).mod(modulus);
  const rawDisplay = toDisplayNumber(raw);

  const ceilingVal = applyDecimalRule(raw);
  const finalVal = normalizeKuberaResult(ceilingVal);

  let extra = null;
  if (extraInfoFn) {
    extra = extraInfoFn({ areaDec, raw, ceilingVal, finalVal });
  } else if (ceilingVal === 0) {
    extra = 'Zero normalization applied (0 → 1)';
  } else if (!raw.eq(toExactDecimal(ceilingVal))) {
    extra = 'Decimal ceiling applied';
  }

  const item = {
    name,
    formula,
    input_value: toDisplayNumber(areaDec),
    raw_result: rawDisplay,
    final_result: finalVal,
    extra_info: extra,
  };
  return { value: finalVal, item };
}

/**
 * Calculate Runam.
 * Formula: Runam = (Area × 9) % 10
 * Applies Decimal Rule (ceiling if decimal component exists), then Zero Rule (0 -> 1).
 */
export function calculateRunam(area) {
  return calculateModuloCeilingMetric(area, {
    name: 'Runam',
    formula: '(Area × 9) % 10',
    multiplier: DEC_9,
    modulus: DEC_10,
  });
}

/**
 * Calculate Vaaram.
 * Formula: Vaaram = (Area × 9) % 7
 * Applies Decimal Rule (ceiling if decimal component exists), then Zero Rule (0 -> 1).
 */
export function calculateVaaram(area) {
  return calculateModuloCeilingMetric(area, {
    name: 'Vaaram',
    formula: '(Area × 9) % 7',
    multiplier: DEC_9,
    modulus: DEC_7,
    extraInfoFn: ({ areaDec, raw, ceilingVal, finalVal }) => {
      if (finalVal === 1 && areaDec.eq(DEC_1320)) {
        return 'Direct evaluation yields 1. User example expected 2 (Unresolved/Requires confirmation).';
      }
      if (ceilingVal === 0) {
        return 'Zero normalization applied (0 → 1)';
      }
      if (!raw.eq(toExactDecimal(ceilingVal))) {
        return 'Decimal ceiling applied';
      }
      return null;
    },
  });
}

/**
 * Calculate Tithi.
 * Formula: Tithi = (Area × 6) % 30
 * Applies Kubera Zero Rule (0 -> 1).
 */
export function calculateTithi(area) {
  const areaDec = toExactDecimal(area);
  const raw = areaDec.times(DEC_6).mod(DEC_30);
  const rawInt = toDisplayNumber(raw);
  const finalVal = normalizeKuberaResult(rawInt);

  const item = {
    name: 'Tithi',
    formula: '(Area × 6) % 30',
    input_value: toDisplayNumber(areaDec),
    raw_result: rawInt,
    final_result: finalVal,
    extra_info: rawInt === 0 ? 'Zero normalization applied (0 → 1)' : null,
  };
  return { value: finalVal, item };
}

/**
 * Calculate Nakshatram.
 * Formula: Nakshatram = (Area × 8) % 27
 * Applies Kubera Zero Rule (0 -> 1).
 * Maps result (1-27) to traditional Vedic Nakshatra name.
 */
export function calculateNakshatram(area) {
  const areaDec = toExactDecimal(area);
  const raw = areaDec.times(DEC_8).mod(DEC_27);
  const rawInt = toDisplayNumber(raw);
  const finalVal = normalizeKuberaResult(rawInt);
  const name = getNakshatraName(finalVal) || 'Unknown';

  const item = {
    name: 'Nakshatram',
    formula: '(Area × 8) % 27',
    input_value: toDisplayNumber(areaDec),
    raw_result: rawInt,
    final_result: finalVal,
    extra_info: `${finalVal} — ${name}`,
  };
  return { value: finalVal, name, item };
}

/**
 * Calculate Yoni.
 * Formula: Yoni = (Area × 3) % 8
 * Applies Decimal Rule (ceiling if decimal component exists), then Zero Rule (0 -> 1).
 */
export function calculateYoni(area) {
  return calculateModuloCeilingMetric(area, {
    name: 'Yoni',
    formula: '(Area × 3) % 8',
    multiplier: DEC_3,
    modulus: DEC_8,
  });
}

/**
 * Calculate Amsam.
 * Formula: Amsam = (Area × 4) % 9
 * Applies Decimal Rule (ceiling if decimal component exists), then Zero Rule (0 -> 1).
 */
export function calculateAmsam(area) {
  return calculateModuloCeilingMetric(area, {
    name: 'Amsam',
    formula: '(Area × 4) % 9',
    multiplier: DEC_4,
    modulus: DEC_9,
  });
}

/**
 * Calculate Aaya.
 * Formula: Aaya = (Area × 9) % 8
 * Applies Decimal Rule (ceiling if decimal component exists), then Zero Rule (0 -> 1).
 */
export function calculateAaya(area) {
  return calculateModuloCeilingMetric(area, {
    name: 'Aaya',
    formula: '(Area × 9) % 8',
    multiplier: DEC_9,
    modulus: DEC_8,
  });
}

/**
 * Calculate Age.
 * Formula: raw_age = (Area × 9) / 120
 * Rule:
 *   1. Calculate raw Age = (Area × 9) / 120
 *   2. Separate integer part and decimal part.
 *   3. Take ONLY the value after the decimal point (fractional portion).
 *   4. Multiply that decimal portion by 120.
 *   5. If raw result is an exact integer, decimal portion is 0 -> final Age is 0.
 */
export function calculateAge(area) {
  const areaDec = toExactDecimal(area);
  const raw = areaDec.times(DEC_9).div(DEC_120);
  const rawDisplay = toDisplayNumber(raw);

  const intPart = raw.floor();
  const decimalPortion = raw.minus(intPart);
  const finalCalc = decimalPortion.times(DEC_120);

  const finalVal = finalCalc.isInteger()
    ? finalCalc.toNumber()
    : finalCalc.toString();

  const item = {
    name: 'Age',
    formula: '(Area × 9) / 120',
    input_value: toDisplayNumber(areaDec),
    raw_result: rawDisplay,
    final_result: finalVal,
    extra_info: `Decimal portion (${decimalPortion.toString()}) × 120`,
  };
  return { value: finalVal, decimalPortion, finalCalc, item };
}

/**
 * Orchestrate full Kubera Vastu calculation for given dimensions and Nakshatra Tarabalam.
 */
export function calculateKubera(length, breadth, height, nakshatra = 1) {
  const lDec = toExactDecimal(length);
  const bDec = toExactDecimal(breadth);
  const hDec = toExactDecimal(height);
  const userNakshatra =
    nakshatra !== null &&
    nakshatra !== undefined &&
    Number.isInteger(nakshatra) &&
    nakshatra >= 1 &&
    nakshatra <= 27
      ? nakshatra
      : 1;

  const { area, item: areaItem } = calculateArea(lDec, bDec);
  const { value: dhanam, item: dhanamItem } = calculateDhanam(area);
  const { value: runam, item: runamItem } = calculateRunam(area);
  const { value: vaaram, item: vaaramItem } = calculateVaaram(area);
  const { value: tithi, item: tithiItem } = calculateTithi(area);
  const { value: nakshatram, name: nakshatraName, item: nakshatramItem } = calculateNakshatram(area);
  const { value: yoni, item: yoniItem } = calculateYoni(area);
  const { value: amsam, item: amsamItem } = calculateAmsam(area);
  const { value: aaya, item: aayaItem } = calculateAaya(area);
  const { value: age, item: ageItem } = calculateAge(area);

  const details = [
    areaItem,
    dhanamItem,
    runamItem,
    vaaramItem,
    tithiItem,
    nakshatramItem,
    yoniItem,
    amsamItem,
    aayaItem,
    ageItem,
  ];

  const areaSummary = toDisplayNumber(area);

  const summary = {
    area: areaSummary,
    dhanam,
    runam,
    vaaram,
    tithi,
    nakshatram,
    yoni,
    amsam,
    aaya,
    age,
  };

  const inputs = {
    length: lDec.toNumber(),
    breadth: bDec.toNumber(),
    height: hDec.toNumber(),
    nakshatra: userNakshatra,
  };

  const tarabalam = calculateTarabalam(userNakshatra, nakshatram);

  const recommendations = findRecommendedDimensions(lDec, bDec, userNakshatra, 10);

  return {
    inputs,
    calculations: summary,
    details,
    nakshatra_name: nakshatraName,
    vaaram_note: VAARAM_NOTE,
    tarabalam,
    recommendations,
  };
}
