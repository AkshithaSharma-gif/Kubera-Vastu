/**
 * Administrator-only API routes.
 */

import { Router } from 'express';
import { requireDatabase, validateObjectIdParam } from '../middleware/validateReport.js';
import { authenticate, requireAdmin, verifyCsrf } from '../middleware/auth.js';
import {
  getAdminOverview,
  listUsers,
  updateUserStatus,
} from '../controllers/adminController.js';

const router = Router();

router.use(requireDatabase, authenticate, requireAdmin);

router.get('/overview', getAdminOverview);
router.get('/users', listUsers);
router.patch('/users/:id/status', verifyCsrf, validateObjectIdParam, updateUserStatus);

export default router;
