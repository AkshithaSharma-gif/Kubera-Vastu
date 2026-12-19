/**
 * Stateless controllers for Kubera Vastu Calculator endpoints.
 */

import { calculateKubera } from '../calculations/kubera.js';
import { getDatabaseStatus } from '../config/db.js';

export function healthCheck(req, res) {
  return res.status(200).json({
    status: 'ok',
    service: 'Kubera V1 Vastu Calculator',
    database: getDatabaseStatus(),
  });
}

export function calculate(req, res) {
  try {
    const { length, breadth, height, nakshatra } = req.validatedInput;
    const response = calculateKubera(length, breadth, height, nakshatra);
    return res.status(200).json(response);
  } catch (err) {
    if (err instanceof TypeError || err instanceof RangeError) {
      return res.status(422).json({ detail: err.message });
    }
    return res.status(500).json({
      detail: 'An error occurred while calculating Kubera Vastu metrics.',
    });
  }
}
