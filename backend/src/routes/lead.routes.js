import { Router } from 'express';
import { leadController } from '../controllers/lead.controller.js';
import { asyncHandler } from '../utils/async-handler.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createLeadSchema,
  updateLeadSchema,
  updateLeadStatusSchema,
  addItineraryDaySchema,
  addItineraryItemSchema,
  addExpenseSchema,
  updatePaymentDetailsSchema,
  leadQuerySchema,
} from '../validators/lead.validator.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';

const router = Router();

// Public route for landing page enquiries
router.post('/', validate(createLeadSchema), asyncHandler(leadController.create));

// Protected routes (require admin authentication)
router.use(authenticate, requireAdmin);

router.get('/', validate(leadQuerySchema, 'query'), asyncHandler(leadController.getAll));
router.get('/stats', asyncHandler(leadController.getStats));
router.get('/:id', asyncHandler(leadController.getById));
router.patch('/:id', validate(updateLeadSchema), asyncHandler(leadController.update));
router.delete('/:id', asyncHandler(leadController.remove));
router.patch('/:id/status', validate(updateLeadStatusSchema), asyncHandler(leadController.updateStatus));

// Days management
router.post('/:id/days', validate(addItineraryDaySchema), asyncHandler(leadController.addDay));
router.patch('/:id/days/:dayId', validate(addItineraryDaySchema), asyncHandler(leadController.updateDay));
router.delete('/:id/days/:dayId', asyncHandler(leadController.deleteDay));
router.post('/:id/days/:dayId/duplicate', asyncHandler(leadController.duplicateDay));

// Items inside days
router.post('/:id/days/:dayId/items', validate(addItineraryItemSchema), asyncHandler(leadController.addItem));
router.patch('/:id/days/:dayId/items/:itemId', validate(addItineraryItemSchema), asyncHandler(leadController.updateItem));
router.delete('/:id/days/:dayId/items/:itemId', asyncHandler(leadController.deleteItem));

// Expenses ledger
router.post('/:id/expenses', validate(addExpenseSchema), asyncHandler(leadController.addExpenseEntry));
router.patch('/:id/expenses/:expenseId', validate(addExpenseSchema), asyncHandler(leadController.updateExpenseEntry));
router.delete('/:id/expenses/:expenseId', asyncHandler(leadController.deleteExpenseEntry));

// Payment ledger details
router.patch('/:id/payment', validate(updatePaymentDetailsSchema), asyncHandler(leadController.updatePayment));

export default router;
