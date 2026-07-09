import { Router } from 'express';
import { adminController } from '../controllers/admin.controller.js';
import { asyncHandler } from '../utils/async-handler.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createAdminSchema, toggleAdminStatusSchema } from '../validators/auth.validator.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireDeveloper } from '../middlewares/role.middleware.js';

const router = Router();

router.use(authenticate, requireDeveloper);

router.get('/', asyncHandler(adminController.listAdmins));
router.post('/', validate(createAdminSchema), asyncHandler(adminController.createAdmin));
router.patch(
  '/:id/status',
  validate(toggleAdminStatusSchema),
  asyncHandler(adminController.toggleAdminStatus)
);

export default router;
