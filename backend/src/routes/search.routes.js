import { Router } from 'express';
import { searchController } from '../controllers/search.controller.js';
import { asyncHandler } from '../utils/async-handler.js';
import { validate } from '../middlewares/validate.middleware.js';
import { searchQuerySchema } from '../validators/auth.validator.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';

const router = Router();

router.get(
  '/',
  authenticate,
  requireAdmin,
  validate(searchQuerySchema, 'query'),
  asyncHandler(searchController.search)
);

export default router;
