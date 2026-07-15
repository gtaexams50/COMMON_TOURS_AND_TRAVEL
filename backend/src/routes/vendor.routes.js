import { Router } from 'express';
import { vendorController } from '../controllers/vendor.controller.js';
import { asyncHandler } from '../utils/async-handler.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createVendorSchema,
  updateVendorSchema,
  vendorQuerySchema,
} from '../validators/vendor.validator.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdminOrEmployee } from '../middlewares/role.middleware.js';

const router = Router();

router.use(authenticate, requireAdminOrEmployee);

router.get('/', validate(vendorQuerySchema, 'query'), asyncHandler(vendorController.getAll));
router.post('/', validate(createVendorSchema), asyncHandler(vendorController.create));
router.get('/:id', asyncHandler(vendorController.getById));
router.patch('/:id', validate(updateVendorSchema), asyncHandler(vendorController.update));
router.delete('/:id', asyncHandler(vendorController.remove));

export default router;
