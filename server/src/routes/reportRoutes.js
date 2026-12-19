/**
 * API routes for Saved Calculation Reports (authenticated + ownership-enforced + CSRF protected).
 */

import { Router } from 'express';
import {
  requireDatabase,
  validateObjectIdParam,
  validateCreateReport,
  validateRenameReport,
} from '../middleware/validateReport.js';
import { authenticate, verifyCsrf } from '../middleware/auth.js';
import {
  createReport,
  listReports,
  getReportById,
  renameReport,
  deleteReport,
} from '../controllers/reportController.js';

const router = Router();

router.use(requireDatabase, authenticate);

router.get('/', listReports);
router.post('/', verifyCsrf, validateCreateReport, createReport);
router.get('/:id', validateObjectIdParam, getReportById);
router.patch('/:id', verifyCsrf, validateObjectIdParam, validateRenameReport, renameReport);
router.delete('/:id', verifyCsrf, validateObjectIdParam, deleteReport);

export default router;
