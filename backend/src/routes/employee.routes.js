import { Router } from 'express';
import { employeeController } from '../controllers/employee.controller.js';
import { asyncHandler } from '../utils/async-handler.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createEmployeeSchema, toggleAdminStatusSchema } from '../validators/auth.validator.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';
import { z } from 'zod';

const router = Router();

// Only ADMIN (Owner) can manage employees
router.use(authenticate, requireAdmin);

router.get('/', asyncHandler(employeeController.listEmployees));
router.post('/', validate(createEmployeeSchema), asyncHandler(employeeController.createEmployee));
router.patch(
  '/:id/status',
  validate(toggleAdminStatusSchema),
  asyncHandler(employeeController.toggleEmployeeStatus)
);
router.patch(
  '/:id/password',
  validate(z.object({ password: z.string().min(6, 'Password must be at least 6 characters') })),
  asyncHandler(employeeController.updateEmployeePassword)
);

export default router;
