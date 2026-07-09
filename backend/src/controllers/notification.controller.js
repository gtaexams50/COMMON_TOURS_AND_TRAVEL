import { notificationService } from '../services/notification.service.js';
import { sendSuccess } from '../utils/api-response.js';

export const notificationController = {
  async getNotifications(req, res) {
    const { type, unreadOnly } = req.validatedQuery || {};
    const data = await notificationService.getNotifications(req.user.id, { type, unreadOnly });
    return sendSuccess(res, {
      message: 'Notifications fetched successfully',
      data,
    });
  },

  async markAsRead(req, res) {
    const data = await notificationService.markAsRead(req.user.id, req.params.id);
    return sendSuccess(res, {
      message: 'Notification marked as read',
      data,
    });
  },

  async markAllAsRead(req, res) {
    await notificationService.markAllAsRead(req.user.id);
    return sendSuccess(res, { message: 'All notifications marked as read' });
  },
};
