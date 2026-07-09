import { whatsappConfig } from '../config/whatsapp.js';
import { buildWhatsAppUrl } from '../utils/whatsapp.js';
import { ApiError } from '../utils/api-error.js';

export const whatsappService = {
  getConfig() {
    return {
      phoneNumber: whatsappConfig.phoneNumber,
      defaultMessage: whatsappConfig.defaultMessage,
      isConfigured: whatsappConfig.isConfigured,
    };
  },

  buildLink(message) {
    if (!whatsappConfig.isConfigured) {
      throw ApiError.badRequest('WhatsApp phone number is not configured');
    }

    const text = message !== undefined && message !== null && message !== ''
      ? message
      : whatsappConfig.defaultMessage;

    const url = buildWhatsAppUrl(whatsappConfig.phoneNumber, text);
    return { url, phoneNumber: whatsappConfig.phoneNumber };
  },
};
