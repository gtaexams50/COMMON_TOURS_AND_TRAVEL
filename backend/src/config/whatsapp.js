import { env } from './env.js';
import { logger } from '../utils/logger.js';
import { normalizeWhatsAppPhone } from '../utils/whatsapp.js';

const phoneNumber = normalizeWhatsAppPhone(env.WHATSAPP_PHONE_NUMBER);
const defaultMessage = env.WHATSAPP_DEFAULT_MESSAGE || '';
const isConfigured = Boolean(phoneNumber);

if (!isConfigured) {
  logger.warn('WhatsApp phone number not configured — Contact on WhatsApp links will be disabled');
}

export const whatsappConfig = {
  phoneNumber,
  defaultMessage,
  isConfigured,
};
