import { Notification } from '../models/notification.model.js';

export const notificationRepository = {
  findByRecipient(recipientId, { limit = 50, type } = {}) {
    const filter = { recipient: recipientId };
    if (type) filter.type = type;
    return Notification.find(filter).sort({ createdAt: -1 }).limit(limit);
  },

  countUnread(recipientId) {
    return Notification.countDocuments({ recipient: recipientId, isRead: false });
  },

  markAsRead(id, recipientId) {
    return Notification.findOneAndUpdate(
      { _id: id, recipient: recipientId },
      { isRead: true, readAt: new Date() },
      { new: true }
    );
  },

  markAllAsRead(recipientId) {
    return Notification.updateMany(
      { recipient: recipientId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
  },

  create(data) {
    return Notification.create(data);
  },

  createMany(items) {
    return Notification.insertMany(items);
  },
};
