import { whatsappService } from '../services/whatsapp.service.js';
import { sendSuccess } from '../utils/api-response.js';

export const whatsappController = {
  getConfig(req, res) {
    const data = whatsappService.getConfig();
    return sendSuccess(res, {
      message: 'WhatsApp configuration fetched',
      data,
    });
  },

  getLink(req, res) {
    const message = req.query.message;
    const data = whatsappService.buildLink(message);
    return sendSuccess(res, {
      message: 'WhatsApp link generated',
      data,
    });
  },
};
