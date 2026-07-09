import { Router } from 'express';
import { tripController } from '../controllers/trip.controller.js';
import { asyncHandler } from '../utils/async-handler.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createTripSchema,
  updateTripSchema,
  updateTripStatusSchema,
  updateTripHotelsSchema,
  updateTripCabSchema,
  addTripPaymentSchema,
  tripNoteSchema,
  tripQuerySchema,
} from '../validators/trip.validator.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/', validate(tripQuerySchema, 'query'), asyncHandler(tripController.getAll));
router.post('/', validate(createTripSchema), asyncHandler(tripController.create));
router.get('/:id', asyncHandler(tripController.getById));
router.patch('/:id', validate(updateTripSchema), asyncHandler(tripController.update));
router.patch('/:id/status', validate(updateTripStatusSchema), asyncHandler(tripController.updateStatus));
router.post('/:id/hotels', validate(updateTripHotelsSchema), asyncHandler(tripController.updateHotels));
router.post('/:id/cab', validate(updateTripCabSchema), asyncHandler(tripController.updateCab));
router.post('/:id/payments', validate(addTripPaymentSchema), asyncHandler(tripController.addPayment));
router.post('/:id/notes', validate(tripNoteSchema), asyncHandler(tripController.addNote));

export default router;
