import { ROLES } from '../constants/roles.js';
import { NOTIFICATION_TYPES, NOTIFICATION_TYPE_LABELS } from '../constants/notification-types.js';
import { notificationRepository } from '../repositories/notification.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/api-error.js';

const seedNotificationsForAdmin = async (adminId) => {
  const existing = await notificationRepository.findByRecipient(adminId, { limit: 1 });
  if (existing.length > 0) return;

  await notificationRepository.createMany([
    {
      recipient: adminId,
      recipientRole: ROLES.ADMIN,
      type: NOTIFICATION_TYPES.NEW_LEAD,
      title: 'New Lead',
      message: 'Sample: Rahul Sharma enquired about Char Dham Package.',
      entityType: 'lead',
      entityId: 'sample-lead-1',
    },
    {
      recipient: adminId,
      recipientRole: ROLES.ADMIN,
      type: NOTIFICATION_TYPES.FOLLOW_UP,
      title: 'Follow-up Due',
      message: 'Sample: Follow-up scheduled for Sneha Patel at 3:00 PM.',
      entityType: 'lead',
      entityId: 'sample-lead-2',
    },
    {
      recipient: adminId,
      recipientRole: ROLES.ADMIN,
      type: NOTIFICATION_TYPES.TRIP_TOMORROW,
      title: 'Trip Tomorrow',
      message: 'Sample: Agra Mathura trip starts tomorrow for Amit Verma.',
      entityType: 'trip',
      entityId: 'sample-trip-1',
    },
    {
      recipient: adminId,
      recipientRole: ROLES.ADMIN,
      type: NOTIFICATION_TYPES.VENDOR_PAYMENT_DUE,
      title: 'Vendor Payment Due',
      message: 'Sample: Hotel Taj Residency balance of ₹27,000 pending.',
      entityType: 'hotel',
      entityId: 'sample-hotel-1',
    },
    {
      recipient: adminId,
      recipientRole: ROLES.ADMIN,
      type: NOTIFICATION_TYPES.CUSTOMER_PAYMENT_DUE,
      title: 'Customer Payment Due',
      message: 'Sample: Trip TRP-1024 has ₹30,000 remaining balance.',
      entityType: 'trip',
      entityId: 'sample-trip-2',
    },
    {
      recipient: adminId,
      recipientRole: ROLES.ADMIN,
      type: NOTIFICATION_TYPES.DOCUMENT_SENT,
      title: 'Document Sent',
      message: 'Sample: Quotation v2 sent to Priya Shah via WhatsApp.',
      entityType: 'document',
      entityId: 'sample-doc-1',
    },
    {
      recipient: adminId,
      recipientRole: ROLES.ADMIN,
      type: NOTIFICATION_TYPES.REFERRAL_USED,
      title: 'Referral Used',
      message: 'Sample: Referral code TRV-8H2K9A used by new lead.',
      entityType: 'referral',
      entityId: 'sample-ref-1',
    },
  ]);
};

export const notificationService = {
  async getNotifications(userId, { type, unreadOnly } = {}) {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.notFound('User not found');

    if (user.role === ROLES.ADMIN) {
      await seedNotificationsForAdmin(user._id);
    }

    let notifications = await notificationRepository.findByRecipient(userId, { type });

    if (unreadOnly) {
      notifications = notifications.filter((n) => !n.isRead);
    }

    const unreadCount = await notificationRepository.countUnread(userId);

    const grouped = {};
    for (const notifType of Object.values(NOTIFICATION_TYPES)) {
      grouped[notifType] = {
        type: notifType,
        label: NOTIFICATION_TYPE_LABELS[notifType],
        count: notifications.filter((n) => n.type === notifType).length,
      };
    }

    return {
      notifications: notifications.map((n) => ({
        id: n._id.toString(),
        type: n.type,
        typeLabel: NOTIFICATION_TYPE_LABELS[n.type],
        title: n.title,
        message: n.message,
        entityType: n.entityType,
        entityId: n.entityId,
        isRead: n.isRead,
        readAt: n.readAt,
        createdAt: n.createdAt,
      })),
      unreadCount,
      categories: grouped,
    };
  },

  async markAsRead(userId, notificationId) {
    const notification = await notificationRepository.markAsRead(notificationId, userId);
    if (!notification) throw ApiError.notFound('Notification not found');
    return { id: notification._id.toString(), isRead: true };
  },

  async markAllAsRead(userId) {
    await notificationRepository.markAllAsRead(userId);
    return { success: true };
  },
};
