import { Router } from 'express';
import { whatsappController } from '../controllers/whatsapp.controller.js';
import { asyncHandler } from '../utils/async-handler.js';

const router = Router();

/** Public — used by website and CRM "Contact on WhatsApp" buttons */
router.get('/config', asyncHandler(whatsappController.getConfig));
router.get('/link', asyncHandler(whatsappController.getLink));

export default router;
