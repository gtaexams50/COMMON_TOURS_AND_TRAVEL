import { Router } from 'express';
import { packageController } from '../controllers/package.controller.js';
import { asyncHandler } from '../utils/async-handler.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createPackageSchema,
  updatePackageSchema,
  packageQuerySchema,
} from '../validators/package.validator.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';
import { uploadSingle } from '../middlewares/upload.middleware.js';

const router = Router();

// Retrieve routes (accessible by visitors or when query string hits slug)
router.get('/', validate(packageQuerySchema, 'query'), asyncHandler(packageController.getAll));
router.get('/slug/:slug', asyncHandler(packageController.getBySlug));

// Admin-only template modification routes
router.use(authenticate, requireAdmin);

router.post('/', validate(createPackageSchema), asyncHandler(packageController.create));
router.get('/:id', asyncHandler(packageController.getById));
router.patch('/:id', validate(updatePackageSchema), asyncHandler(packageController.update));
router.post('/:id/duplicate', asyncHandler(packageController.duplicate));
// archive and delete
router.patch('/:id/archive', asyncHandler(packageController.archive));
router.delete('/:id', asyncHandler(packageController.remove));

// Image upload
router.post('/upload', uploadSingle('image'), asyncHandler(packageController.uploadImage));

export default router;
