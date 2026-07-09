import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller.js';
import { asyncHandler } from '../utils/async-handler.js';
import { validate } from '../middlewares/validate.middleware.js';
import { notificationQuerySchema } from '../validators/auth.validator.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';

const router = Router();

router.get(
  '/',
  authenticate,
  requireAdmin,
  validate(notificationQuerySchema, 'query'),
  asyncHandler(notificationController.getNotifications)
);

router.patch(
  '/read-all',
  authenticate,
  requireAdmin,
  asyncHandler(notificationController.markAllAsRead)
);

router.patch(
  '/:id/read',
  authenticate,
  requireAdmin,
  asyncHandler(notificationController.markAsRead)
);

export default router;
