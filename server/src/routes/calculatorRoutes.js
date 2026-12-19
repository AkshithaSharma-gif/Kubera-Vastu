/**
 * API routes for Kubera Vastu Calculator.
 */

import { Router } from 'express';
import { healthCheck, calculate } from '../controllers/calculatorController.js';
import { validateCalculationInput } from '../middleware/validateCalculation.js';

const router = Router();

router.get('/health', healthCheck);
router.post('/calculate', validateCalculationInput, calculate);

export default router;
