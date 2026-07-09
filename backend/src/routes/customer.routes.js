import { Router } from 'express';
import { customerController } from '../controllers/customer.controller.js';
import { asyncHandler } from '../utils/async-handler.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  updateCustomerSchema,
  customerNoteSchema,
  customerQuerySchema,
} from '../validators/customer.validator.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/', validate(customerQuerySchema, 'query'), asyncHandler(customerController.getAll));
router.get('/:id', asyncHandler(customerController.getById));
router.patch('/:id', validate(updateCustomerSchema), asyncHandler(customerController.update));
router.post('/:id/notes', validate(customerNoteSchema), asyncHandler(customerController.addNote));

export default router;
