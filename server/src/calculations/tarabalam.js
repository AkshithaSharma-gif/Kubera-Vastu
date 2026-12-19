/**
 * Tarabalam calculations and dimension recommendation engine.
 */

import { getNakshatraName, getTaraInfo } from './mappings.js';
import { toExactDecimal } from './rounding.js';
import {
  calculateArea,
  calculateNakshatram,
  calculateAaya,
  calculateDhanam,
  calculateRunam,
} from './kubera.js';

function pythonMod(a, n) {
  return ((a % n) + n) % n;
}

class CandidatePriorityQueue {
  constructor() {
    this.heap = [];
  }

  get length() {
    return this.heap.length;
  }

  static compare(a, b) {
    const areaCmp = b.area.cmp(a.area);
    if (areaCmp !== 0) return areaCmp;
    const lenCmp = b.length.cmp(a.length);
    if (lenCmp !== 0) return lenCmp;
    return b.breadth.cmp(a.breadth);
  }

  push(item) {
    this.heap.push(item);
    this._bubbleUp(this.heap.length - 1);
  }

  pop() {
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  _bubbleUp(idx) {
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      if (CandidatePriorityQueue.compare(this.heap[idx], this.heap[parentIdx]) < 0) {
        const tmp = this.heap[idx];
        this.heap[idx] = this.heap[parentIdx];
        this.heap[parentIdx] = tmp;
        idx = parentIdx;
      } else {
        break;
      }
    }
  }

  _sinkDown(idx) {
    const len = this.heap.length;
    while (true) {
      let smallest = idx;
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      if (left < len && CandidatePriorityQueue.compare(this.heap[left], this.heap[smallest]) < 0) {
        smallest = left;
      }
      if (right < len && CandidatePriorityQueue.compare(this.heap[right], this.heap[smallest]) < 0) {
        smallest = right;
      }
      if (smallest !== idx) {
        const tmp = this.heap[idx];
        this.heap[idx] = this.heap[smallest];
        this.heap[smallest] = tmp;
        idx = smallest;
      } else {
        break;
      }
    }
  }
}

export function calculateTarabalam(inputNakshatra, targetNakshatra) {
  const taraCount = pythonMod(targetNakshatra - inputNakshatra, 27) + 1;
  const taraNumber = pythonMod(taraCount - 1, 9) + 1;

  const taraInfo = getTaraInfo(taraNumber) || { name: 'Unknown', suitable: false };
  const inputName = getNakshatraName(inputNakshatra) || 'Unknown';
  const targetName = getNakshatraName(targetNakshatra) || 'Unknown';

  return {
    input_nakshatra: inputNakshatra,
    input_nakshatra_name: inputName,
    target_nakshatra: targetNakshatra,
    target_nakshatra_name: targetName,
    tara_count: taraCount,
    tara_number: taraNumber,
    tara_name: taraInfo.name,
    suitable: taraInfo.suitable,
  };
}

export function findRecommendedDimensions(maxLength, maxBreadth, inputNakshatra, topN = 10) {
  const maxL = toExactDecimal(maxLength);
  const maxB = toExactDecimal(maxBreadth);
  const step = toExactDecimal('0.1');
  const zero = toExactDecimal('0');

  const pq = new CandidatePriorityQueue();
  const { area: initialArea } = calculateArea(maxL, maxB);
  pq.push({ area: initialArea, length: maxL, breadth: maxB });

  const keyFor = (l, b) => `${l.canonicalKey()}|${b.canonicalKey()}`;
  const visited = new Set([keyFor(maxL, maxB)]);
  const recommendations = [];

  while (pq.length > 0 && recommendations.length < topN) {
    const { length: l, breadth: b } = pq.pop();
    const { area } = calculateArea(l, b);

    const { value: nakshatraNum, name: nakshatraName } = calculateNakshatram(area);
    const taraDetail = calculateTarabalam(inputNakshatra, nakshatraNum);

    if (taraDetail.suitable) {
      const lDisplay = l.toNumber();
      const bDisplay = b.toNumber();
      const areaDisplay = area.toNumber();

      const { value: aaya } = calculateAaya(area);
      const { value: dhanam } = calculateDhanam(area);
      const { value: runam } = calculateRunam(area);

      recommendations.push({
        length: lDisplay,
        breadth: bDisplay,
        area: areaDisplay,
        nakshatram: nakshatraNum,
        nakshatra_name: nakshatraName,
        tara_count: taraDetail.tara_count,
        tara_number: taraDetail.tara_number,
        tara_name: taraDetail.tara_name,
        suitable: taraDetail.suitable,
        aaya,
        dhanam,
        runam,
      });
    }

    const nextL = l.minus(step);
    if (nextL.gt(zero)) {
      const nextLKey = keyFor(nextL, b);
      if (!visited.has(nextLKey)) {
        visited.add(nextLKey);
        pq.push({ area: calculateArea(nextL, b).area, length: nextL, breadth: b });
      }
    }

    const nextB = b.minus(step);
    if (nextB.gt(zero)) {
      const nextBKey = keyFor(l, nextB);
      if (!visited.has(nextBKey)) {
        visited.add(nextBKey);
        pq.push({ area: calculateArea(l, nextB).area, length: l, breadth: nextB });
      }
    }
  }

  return recommendations;
}
