/**
 * Nakshatra and Tarabalam mappings for Kubera Vastu Calculator.
 */

export const NAKSHATRA_MAP = {
  1: 'Ashwini',
  2: 'Bharani',
  3: 'Krittika',
  4: 'Rohini',
  5: 'Mrigashira',
  6: 'Ardra',
  7: 'Punarvasu',
  8: 'Pushya',
  9: 'Ashlesha',
  10: 'Magha',
  11: 'Purva Phalguni',
  12: 'Uttara Phalguni',
  13: 'Hasta',
  14: 'Chitra',
  15: 'Swati',
  16: 'Vishakha',
  17: 'Anuradha',
  18: 'Jyeshtha',
  19: 'Mula',
  20: 'Purva Ashadha',
  21: 'Uttara Ashadha',
  22: 'Shravana',
  23: 'Dhanishtha',
  24: 'Shatabhisha',
  25: 'Purva Bhadrapada',
  26: 'Uttara Bhadrapada',
  27: 'Revati',
};

export const TARA_MAP = {
  1: { name: 'Janma', suitable: false },
  2: { name: 'Sampat', suitable: true },
  3: { name: 'Vipat', suitable: false },
  4: { name: 'Kshema', suitable: true },
  5: { name: 'Pratyak', suitable: false },
  6: { name: 'Sadhana', suitable: true },
  7: { name: 'Naidhana', suitable: false },
  8: { name: 'Mitra', suitable: true },
  9: { name: 'Param Mitra', suitable: true },
};

export const SUITABLE_TARAS = new Set([2, 4, 6, 8, 9]);
export const NOT_SUITABLE_TARAS = new Set([1, 3, 5, 7]);

/**
 * Retrieve Nakshatra name for a given number (1-27).
 * @param {number} nakshatraNumber
 * @returns {string|null}
 */
export function getNakshatraName(nakshatraNumber) {
  return NAKSHATRA_MAP[nakshatraNumber] ?? null;
}

/**
 * Retrieve Tarabalam information for a given Tara number (1-9).
 * @param {number} taraNumber
 * @returns {{ name: string, suitable: boolean }|null}
 */
export function getTaraInfo(taraNumber) {
  return TARA_MAP[taraNumber] ?? null;
}
