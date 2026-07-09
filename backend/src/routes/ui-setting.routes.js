import { Router } from 'express';
import { getUiSettings, updateUiSettings } from '../controllers/ui-setting.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';

const router = Router();

// Public route for fetching website UI configuration settings
router.get('/', getUiSettings);

// Protected routes (Admin access required to modify user-ui settings)
router.post('/', authenticate, requireAdmin, updateUiSettings);

export default router;
